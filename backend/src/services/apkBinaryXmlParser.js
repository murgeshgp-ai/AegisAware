const RES_XML_TYPE = 0x0003;
const RES_STRING_POOL_TYPE = 0x0001;
const RES_XML_RESOURCE_MAP_TYPE = 0x0180;
const RES_XML_START_ELEMENT_TYPE = 0x0102;

const UTF8_FLAG = 0x0100;

const TYPE_REFERENCE = 0x01;
const TYPE_STRING = 0x03;
const TYPE_INT_DEC = 0x10;
const TYPE_INT_HEX = 0x11;
const TYPE_INT_BOOLEAN = 0x12;

function readUtf8Length(buffer, offset) {
  let len = buffer.readUInt8(offset);
  let bytesRead = 1;
  if ((len & 0x80) !== 0) {
    len = ((len & 0x7f) << 8) | buffer.readUInt8(offset + 1);
    bytesRead = 2;
  }
  return { len, bytesRead };
}

function readUtf16Length(buffer, offset) {
  let len = buffer.readUInt16LE(offset);
  let bytesRead = 2;
  if ((len & 0x8000) !== 0) {
    len = ((len & 0x7fff) << 16) | buffer.readUInt16LE(offset + 2);
    bytesRead = 4;
  }
  return { len, bytesRead };
}

function parseStringPool(buffer, chunkOffset, chunkSize) {
  if (chunkOffset + 28 > buffer.length || chunkOffset + chunkSize > buffer.length) {
    return [];
  }

  const stringCount = buffer.readUInt32LE(chunkOffset + 8);
  const flags = buffer.readUInt32LE(chunkOffset + 16);
  const stringsStart = buffer.readUInt32LE(chunkOffset + 20);
  const isUtf8 = (flags & UTF8_FLAG) !== 0;

  const offsetsTableStart = chunkOffset + 28;
  const dataBase = chunkOffset + stringsStart;
  const strings = [];

  for (let i = 0; i < stringCount; i += 1) {
    const offsetEntryPos = offsetsTableStart + i * 4;
    if (offsetEntryPos + 4 > chunkOffset + chunkSize) {
      break;
    }

    const strRelativeOffset = buffer.readUInt32LE(offsetEntryPos);
    const strPos = dataBase + strRelativeOffset;

    if (strPos >= chunkOffset + chunkSize) {
      strings.push('');
      continue;
    }

    try {
      if (isUtf8) {
        const charLenInfo = readUtf8Length(buffer, strPos);
        const byteLenInfo = readUtf8Length(buffer, strPos + charLenInfo.bytesRead);
        const textStart = strPos + charLenInfo.bytesRead + byteLenInfo.bytesRead;
        const textEnd = Math.min(textStart + byteLenInfo.len, chunkOffset + chunkSize);
        strings.push(buffer.toString('utf8', textStart, textEnd));
      } else {
        const charLenInfo = readUtf16Length(buffer, strPos);
        const textStart = strPos + charLenInfo.bytesRead;
        const textEnd = Math.min(textStart + charLenInfo.len * 2, chunkOffset + chunkSize);
        strings.push(buffer.toString('utf16le', textStart, textEnd));
      }
    } catch {
      strings.push('');
    }
  }

  return strings;
}

function decodeAttributeValue(strings, rawStringIndex, valueType, data) {
  if (rawStringIndex !== -1 && rawStringIndex < strings.length) {
    return strings[rawStringIndex];
  }
  if (valueType === TYPE_STRING && data < strings.length) {
    return strings[data];
  }
  if (valueType === TYPE_INT_BOOLEAN) {
    return data !== 0;
  }
  if (valueType === TYPE_INT_DEC) {
    return data >> 0;
  }
  if (valueType === TYPE_INT_HEX) {
    return `0x${(data >>> 0).toString(16)}`;
  }
  if (valueType === TYPE_REFERENCE) {
    return `@0x${(data >>> 0).toString(16)}`;
  }
  return null;
}

function fallbackExtractPermissions(buffer) {
  const asciiText = buffer.toString('latin1');
  const utf16Text = buffer.toString('utf16le');
  const combined = `${asciiText}\n${utf16Text}`;
  const matches = combined.match(/android\.permission\.[A-Z0-9_]+/g) || [];
  return [...new Set(matches)];
}

/**
 * Pure static parser for compiled Android binary XML (AndroidManifest.xml).
 * Extracts package metadata, SDK targets, permissions, and security-relevant attributes
 * without executing any code.
 */
export function parseBinaryAndroidManifest(buffer) {
  const result = {
    parsedBinaryXml: false,
    packageName: null,
    versionCode: null,
    versionName: null,
    minSdkVersion: null,
    targetSdkVersion: null,
    applicationLabel: null,
    debuggable: null,
    allowBackup: null,
    usesCleartextTraffic: null,
    permissions: [],
    exportedComponents: [],
    parseNotes: [],
  };

  if (!Buffer.isBuffer(buffer) || buffer.length < 8) {
    result.parseNotes.push('AndroidManifest.xml buffer is empty or too small.');
    return result;
  }

  const rootType = buffer.readUInt16LE(0);
  const rootHeaderSize = buffer.readUInt16LE(2);
  const rootSize = buffer.readUInt32LE(4);

  if (rootType !== RES_XML_TYPE || rootHeaderSize < 8 || rootSize > buffer.length) {
    result.parseNotes.push(
      'AndroidManifest.xml does not start with a standard RES_XML_TYPE header; attempted printable permission string fallback.',
    );
    result.permissions = fallbackExtractPermissions(buffer);
    return result;
  }

  let strings = [];
  let offset = rootHeaderSize;
  const permissionSet = new Set();

  while (offset + 8 <= rootSize) {
    const chunkType = buffer.readUInt16LE(offset);
    const chunkHeaderSize = buffer.readUInt16LE(offset + 2);
    const chunkSize = buffer.readUInt32LE(offset + 4);

    if (chunkSize < 8 || offset + chunkSize > rootSize) {
      result.parseNotes.push('Encountered truncated AXML chunk; partial metadata extracted.');
      break;
    }

    if (chunkType === RES_STRING_POOL_TYPE) {
      strings = parseStringPool(buffer, offset, chunkSize);
    } else if (chunkType === RES_XML_RESOURCE_MAP_TYPE) {
      // Resource map parsed structurally by skipping cleanly to element chunks.
    } else if (chunkType === RES_XML_START_ELEMENT_TYPE && chunkHeaderSize >= 16) {
      const nameIdx = buffer.readInt32LE(offset + 20);
      const attrStart = buffer.readUInt16LE(offset + 24);
      const attrSize = buffer.readUInt16LE(offset + 26);
      const attrCount = buffer.readUInt16LE(offset + 28);

      const tagName = nameIdx >= 0 && nameIdx < strings.length ? strings[nameIdx] : '';
      const attrs = {};
      const firstAttrOffset = offset + 16 + attrStart;

      for (let i = 0; i < attrCount; i += 1) {
        const attrPos = firstAttrOffset + i * attrSize;
        if (attrPos + 20 > offset + chunkSize) {
          break;
        }
        const attrNameIdx = buffer.readInt32LE(attrPos + 4);
        const attrRawValueIdx = buffer.readInt32LE(attrPos + 8);
        const attrValueType = buffer.readUInt8(attrPos + 15);
        const attrData = buffer.readInt32LE(attrPos + 16);

        const attrName =
          attrNameIdx >= 0 && attrNameIdx < strings.length ? strings[attrNameIdx] : '';
        if (attrName) {
          attrs[attrName] = decodeAttributeValue(strings, attrRawValueIdx, attrValueType, attrData);
        }
      }

      if (tagName === 'manifest') {
        if (typeof attrs.package === 'string') result.packageName = attrs.package;
        if (attrs.versionCode !== undefined && attrs.versionCode !== null) {
          result.versionCode = String(attrs.versionCode);
        }
        if (attrs.versionName !== undefined && attrs.versionName !== null) {
          result.versionName = String(attrs.versionName);
        }
      } else if (tagName === 'uses-sdk') {
        if (attrs.minSdkVersion !== undefined && attrs.minSdkVersion !== null) {
          const parsedMin = Number(attrs.minSdkVersion);
          if (Number.isFinite(parsedMin)) result.minSdkVersion = parsedMin;
        }
        if (attrs.targetSdkVersion !== undefined && attrs.targetSdkVersion !== null) {
          const parsedTarget = Number(attrs.targetSdkVersion);
          if (Number.isFinite(parsedTarget)) result.targetSdkVersion = parsedTarget;
        }
      } else if (tagName === 'uses-permission' || tagName === 'uses-permission-sdk-23') {
        if (typeof attrs.name === 'string' && attrs.name.trim()) {
          permissionSet.add(attrs.name.trim());
        }
      } else if (tagName === 'application') {
        if (attrs.label !== undefined && attrs.label !== null) {
          result.applicationLabel = String(attrs.label);
        }
        if (typeof attrs.debuggable === 'boolean') {
          result.debuggable = attrs.debuggable;
        }
        if (typeof attrs.allowBackup === 'boolean') {
          result.allowBackup = attrs.allowBackup;
        }
        if (typeof attrs.usesCleartextTraffic === 'boolean') {
          result.usesCleartextTraffic = attrs.usesCleartextTraffic;
        }
      } else if (
        ['activity', 'activity-alias', 'service', 'receiver', 'provider'].includes(tagName) &&
        attrs.exported === true &&
        typeof attrs.name === 'string'
      ) {
        result.exportedComponents.push({
          type: tagName,
          name: attrs.name,
        });
      }
    }

    offset += chunkSize;
  }

  result.parsedBinaryXml = true;
  result.permissions = [...permissionSet].sort();
  return result;
}
