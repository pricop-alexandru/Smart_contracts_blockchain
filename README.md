# Medical Platform Blockchain Project

A decentralized medical record platform built with Solidity smart contracts and React frontend, integrated with MetaMask and Sepolia testnet.

## Features

- **Smart Contract**: MedicalPlatform.sol with ZK proof verification
- **MetaMask Integration**: Wallet connection and transaction signing
- **Sepolia Testnet**: Deployed on Ethereum testnet
- **Medical Records**: Store and retrieve medical data with IPFS integration
- **Payment System**: ETH payments for medical consultations

## Project Structure

```
├── contracts/           # Solidity smart contracts
├── scripts/            # Deployment scripts
├── src/               # React frontend
├── test/              # Contract tests
└── hardhat.config.js  # Hardhat configuration
```

## 🚀 Quick Start

### Prerequisites

1. **MetaMask Browser Extension** - [Install MetaMask](https://metamask.io/download/)
2. **Sepolia Testnet ETH** - Get free ETH from [Sepolia Faucet](https://sepoliafaucet.com)
3. **Node.js** (v16 or higher)
4. **Infura Account** - [Get API Key](https://infura.io/)

### 1. Clone and Install

```bash
git clone <repository-url>
cd proiect-blockchain
npm install
```

### 2. Configure Environment

Copy the environment template and fill in your details:

```bash
cp env.example .env
```

Edit `.env` with your keys:
```
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_metamask_private_key_without_0x
ETHERSCAN_API_KEY=your_etherscan_api_key
```

⚠️ **Security Warning**: Never commit your `.env` file or share your private key!

### 3. Deploy Smart Contract

```bash
# Deploy to Sepolia testnet
npx hardhat run scripts/deploy.js --network sepolia
```

Copy the deployed contract address and update it in `src/App.js`.

### 4. Start Frontend

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) and connect your MetaMask wallet.

## 📋 Requirements Fulfillment

### Part 1: Smart Contracts (Mandatory)
- ✅ Solidity data types (mappings, address)
- ✅ Event logging (RecordUpdated, DoctorPaid)
- ✅ Modifiers (owner check in withdrawFunds)
- ✅ All function types (external, view, payable)
- ✅ ETH transfers (consultation payments)
- ✅ Contract interaction (MedicalPlatform ↔ ZkVerifierSim)

### Part 2: Web3 Frontend (Mandatory)
- ✅ Web3 library integration (ethers.js v6)
- ✅ MetaMask connection and account access
- ✅ Transaction initiation and signing

### Optional Requirements
- ✅ Advanced error handling
- ✅ Gas estimation and cost analysis
- ✅ Transaction state monitoring

## 🧪 Testing

```bash
# Run contract tests
npx hardhat test

# Run with gas reporting
REPORT_GAS=true npx hardhat test
```

## 📜 Smart Contract Details

- **MedicalPlatform**: Main contract for medical records
- **ZkVerifierSim**: ZK proof verification simulator
- **Networks**: Sepolia testnet deployment
- **Standards**: Compatible with ERC-20 for payments

## 🔧 Development Scripts

### Frontend Scripts

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

### Hardhat Scripts

```bash
# Compile contracts
npx hardhat compile

# Deploy locally
npx hardhat run scripts/deploy.js

# Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia

# Verify contract on Etherscan
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS
```

## 🐛 Troubleshooting

### Transaction Issues

1. **"Transaction failed"** - Check your Sepolia ETH balance at [Sepolia Faucet](https://sepoliafaucet.com)
2. **"Wrong network"** - Ensure MetaMask is set to Sepolia Testnet
3. **"Contract not found"** - Verify the contract address in `src/App.js` matches your deployment
4. **"Insufficient funds"** - Get test ETH from faucet

### Common Errors

- **MetaMask not connecting**: Refresh page and try again
- **Network switching fails**: Manually add Sepolia network in MetaMask
- **Gas estimation fails**: Check contract logic and inputs

### Network Configuration

Add Sepolia manually in MetaMask:
- Network Name: Sepolia Testnet
- RPC URL: https://sepolia.infura.io/v3/
- Chain ID: 11155111
- Currency Symbol: ETH

## 📚 Learn More

- [Hardhat Documentation](https://hardhat.org/docs)
- [Ethers.js Documentation](https://docs.ethers.org/)
- [MetaMask Developer Docs](https://docs.metamask.io/)
- [Sepolia Testnet](https://sepolia.dev/)

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
