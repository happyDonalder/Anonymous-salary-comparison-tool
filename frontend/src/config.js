// 合约配置
export const CONTRACT_ADDRESS = "0x4eEB5424d0Ba27790Fc3D79bab3B273Ae2f71b6A"; // 演示版本合约地址

export const CONTRACT_ABI = [
  "function submitSalary(bytes32 salaryHash, string calldata industry, string calldata position) external",
  "function getUserInfo(address user) external view returns (string memory industry, string memory position, uint256 timestamp, bool exists)",
  "function getSalaryHash(address user) external view returns (bytes32)",
  "function getIndustrySubmissionCount(string calldata industry) external view returns (uint256)",
  "function getPositionSubmissionCount(string calldata position) external view returns (uint256)",
  "function getAllSubmitters() external view returns (address[] memory)",
  "function getIndustrySubmitters(string calldata industry) external view returns (address[] memory)",
  "function getPositionSubmitters(string calldata position) external view returns (address[] memory)",
  "function calculateRanking(address user) external view returns (uint256 globalRank, uint256 industryRank, uint256 positionRank)",
  "function totalSubmissions() external view returns (uint256)",
  "event SalarySubmitted(address indexed user, string industry, string position, uint256 timestamp)"
];

// Sepolia 测试网配置
export const NETWORK_CONFIG = {
  chainId: '0xaa36a7', // 11155111 in hex
  chainName: 'Sepolia',
  rpcUrls: ['https://eth-sepolia.g.alchemy.com/v2/Q9OP_2r5heYkxJymvtTWb'],
  nativeCurrency: {
    name: 'Sepolia ETH',
    symbol: 'ETH',
    decimals: 18
  },
  blockExplorerUrls: ['https://sepolia.etherscan.io']
};

// Industry options
export const INDUSTRIES = [
  'Technology/IT',
  'Finance',
  'Healthcare',
  'Education',
  'Manufacturing',
  'Retail',
  'Consulting',
  'Media & Entertainment',
  'Real Estate',
  'Other'
];

// Position options
export const POSITIONS = [
  'Software Engineer',
  'Product Manager',
  'Data Analyst',
  'Designer',
  'Marketing Manager',
  'Sales Representative',
  'HR Manager',
  'Financial Analyst',
  'Operations Manager',
  'Consultant',
  'Other'
];

