export function formatAddress(address, chars = 6) {
  if (!address) return '0x0000...';
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function formatBytes32String(str) {
  const buffer = Buffer.alloc(32, 0);
  buffer.write(str, 0, 'utf8');
  return `0x${buffer.toString('hex')}`;
}

export function parseBytes32String(bytes32) {
  const str = Buffer.from(bytes32.replace('0x', ''), 'hex').toString('utf8');
  return str.replace(/\0/g, '');
}

export function formatNumber(num, decimals = 0) {
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatDate(timestamp) {
  if (!timestamp) return 'N/A';
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getErrorMessage(error) {
  if (error.message) {
    if (error.message.includes('reverted')) {
      const match = error.message.match(/reverted with reason string '([^']+)'/);
      return match ? match[1] : 'Transaction reverted';
    }
    return error.message;
  }
  return 'Unknown error';
}

export function calculatePercentage(part, total) {
  if (total === 0) return 0;
  return Math.round((part / total) * 100);
}