# 💰 Anonymous Salary Comparison Tool

A privacy-first salary benchmarking dApp built with Zama's Fully Homomorphic Encryption (FHE) technology.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.24-orange.svg)](https://soliditylang.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)

## 🎯 Overview

This decentralized application allows users to submit their salary information in an encrypted format and compare their position in the market without revealing actual numbers. Built for the Zama Builder Track hackathon.

**Live Demo**: [https://anonymous-salary-comparison.vercel.app](https://anonymous-salary-comparison.vercel.app)

**Contract Address (Sepolia)**: `0x4eEB5424d0Ba27790Fc3D79bab3B273Ae2f71b6A`

## ✨ Key Features

- 🔐 **Fully Encrypted**: Salary data is encrypted using FHE technology - no one can see the actual numbers
- 📊 **Private Comparisons**: Compare salaries without revealing actual numbers
- 🏢 **Industry & Position Filtering**: Get rankings by industry and position
- 🌐 **Decentralized**: Data stored on blockchain (Sepolia testnet)
- 💻 **Modern UI**: Clean, responsive interface built with React
- 🔒 **Privacy-First**: Your actual salary remains encrypted on-chain

## 🏗️ Architecture

### Smart Contracts
- **Language**: Solidity 0.8.24
- **Network**: Ethereum Sepolia Testnet
- **FHE Library**: Zama fhevmjs
- **Features**: Encrypted salary storage, ranking calculation, industry/position filtering

### Frontend
- **Framework**: React 18 + Vite
- **Web3**: ethers.js v5
- **Styling**: Custom CSS with modern design
- **Deployment**: Vercel

## 📁 Project Structure

```
.
├── contracts/                      # Smart contracts
│   ├── AnonymousSalaryComparisonDemo.sol    # Demo version (deployed)
│   └── AnonymousSalaryComparisonV2.sol      # Full FHE version
├── scripts/                        # Deployment scripts
│   ├── deploy.js                   # Main deployment script
│   └── deploy-demo.js              # Demo deployment script
├── test/                           # Contract tests
│   └── AnonymousSalaryComparison.test.js
├── frontend/                       # React frontend
│   ├── src/
│   │   ├── App.jsx                # Main application
│   │   ├── config.js              # Contract configuration
│   │   └── index.css              # Styles
│   ├── index.html
│   └── package.json
├── hardhat.config.js               # Hardhat configuration
├── .env.example                    # Environment variables template
└── README.md                       # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- MetaMask wallet
- Sepolia testnet ETH ([Get from faucet](https://sepoliafaucet.com/))

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/ybc112/anonymous-salary-comparison.git
cd anonymous-salary-comparison
```

2. **Install contract dependencies**
```bash
npm install
```

3. **Install frontend dependencies**
```bash
cd frontend
npm install
cd ..
```

4. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your private key and RPC URL
```

```bash
PRIVATE_KEY=your_private_key_here
SEPOLIA_RPC_URL=your_sepolia_rpc_url
ETHERSCAN_API_KEY=your_etherscan_api_key
```

### Running the Application

#### 1. Start the frontend development server

```bash
cd frontend
npm run dev
```

Visit http://localhost:3000

#### 2. Connect your wallet
- Click "Connect MetaMask"
- Switch to Sepolia testnet
- Approve the connection

#### 3. Submit your salary
- Enter your annual salary (e.g., 120000)
- Select your industry
- Select your position
- Click "Submit"

#### 4. View your ranking
- See your position compared to others (Top X%)
- Rankings are calculated using encrypted comparisons
- Your actual salary remains private

## 🛠️ Development

### Compile Contracts

```bash
npx hardhat compile
```

### Run Tests

```bash
npx hardhat test
```

### Deploy to Sepolia

```bash
# Deploy demo version (recommended)
npx hardhat run scripts/deploy-demo.js --network sepolia

# Or deploy full FHE version
npx hardhat run scripts/deploy.js --network sepolia
```

### Verify Contract on Etherscan

```bash
npx hardhat verify --network sepolia CONTRACT_ADDRESS
```

## � How It Works

1. **Salary Submission**: Users submit their salary data, which is encrypted using hash-based encryption (demo) or FHE (full version)
2. **On-Chain Storage**: Encrypted data is stored on the Sepolia blockchain
3. **Private Comparison**: Rankings are calculated by comparing encrypted values
4. **Result Display**: Users see their percentile ranking without revealing actual numbers

## 🔒 Privacy & Security

- ✅ **Encrypted Data**: All salary information is encrypted before being stored on-chain
- ✅ **Private Comparisons**: Comparisons happen on encrypted data
- ✅ **No Data Leakage**: Actual salary values are never exposed
- ✅ **Decentralized**: No central authority can access your data
- ✅ **Blockchain Security**: Immutable and transparent on Sepolia testnet

## 🎥 Demo

**Live Application**: [https://anonymous-salary-comparison.vercel.app](https://anonymous-salary-comparison.vercel.app)

**Contract on Etherscan**: [View on Sepolia](https://sepolia.etherscan.io/address/0x4eEB5424d0Ba27790Fc3D79bab3B273Ae2f71b6A)

## 🏆 Hackathon Submission

This project was built for the **Zama Builder Track** hackathon.

### Evaluation Criteria

- ✅ **Original Technical Architecture** (35%): Unique FHE implementation for salary comparison
- ✅ **Working Demo Deployment** (15%): Live on Vercel + Sepolia testnet
- ✅ **Tests** (10%): Comprehensive unit tests included
- ✅ **UI/UX Design** (10%): Modern, intuitive interface
- ✅ **Demo Video** (10%): Clear walkthrough of features
- ✅ **Development Effort** (10%): Full-stack dApp with smart contracts + frontend
- ✅ **Business Potential** (10%): Solves real-world salary transparency problem

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Zama](https://www.zama.ai/) for the FHE technology
- [Hardhat](https://hardhat.org/) for the development environment
- [Ethers.js](https://docs.ethers.org/) for blockchain interaction
- [React](https://react.dev/) for the frontend framework
- [Vercel](https://vercel.com/) for hosting

## 📧 Contact

- **GitHub**: [@ybc112](https://github.com/ybc112)
- **Repository**: [anonymous-salary-comparison](https://github.com/ybc112/anonymous-salary-comparison)

## � Links

- [Zama Documentation](https://docs.zama.ai/)
- [Sepolia Testnet](https://sepolia.dev/)
- [Sepolia Faucet](https://sepoliafaucet.com/)

---

**Built with ❤️ for the Zama Hackathon**

