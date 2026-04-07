import React, { useState } from "react";
import { ethers } from "ethers";
import "./App.css";

// Sepolia Testnet Contract Address
// Deployed: 0xbd5394D30Ec4b2e4a600365c0743fcDe1A6ec7Ee
const contractAddress = "0xbd5394D30Ec4b2e4a600365c0743fcDe1A6ec7Ee";

// Sepolia Testnet Configuration
const SEPOLIA_CHAIN_ID = '0xaa36a7'; // 11155111 in hex
const SEPOLIA_NETWORK = {
  chainId: SEPOLIA_CHAIN_ID,
  chainName: 'Sepolia Testnet',
  nativeCurrency: {
    name: 'SepoliaETH',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: ['https://sepolia.infura.io/v3/'],
  blockExplorerUrls: ['https://sepolia.etherscan.io/'],
};

// ABI PENTRU CONTRACTUL SIMPLIFICAT (FARA CONSTRUCTOR COMPLEX)
const contractABI = [
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "address",
				"name": "patient",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			}
		],
		"name": "DoctorPaid",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "patient",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "newHash",
				"type": "string"
			}
		],
		"name": "RecordUpdated",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_proof",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_ipfsHash",
				"type": "string"
			}
		],
		"name": "addMedicalRecord",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getMyRecord",
		"outputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "payForConsultation",
		"outputs": [],
		"stateMutability": "payable",
		"type": "function"
	}
];

function App() {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [ipfsLink, setIpfsLink] = useState("");
  const [proof, setProof] = useState("");
  const [status, setStatus] = useState("");
  const [networkName, setNetworkName] = useState("");
  const [balance, setBalance] = useState("");
  const [myRecord, setMyRecord] = useState("");

  // Check if MetaMask is on Sepolia network
  const checkNetwork = async () => {
    if (!window.ethereum) return false;

    try {
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const isSepolia = chainId === SEPOLIA_CHAIN_ID;

      if (chainId === '0x1') setNetworkName('Mainnet');
      else if (chainId === '0xaa36a7') setNetworkName('Sepolia Testnet');
      else if (chainId === '0x5') setNetworkName('Goerli Testnet');
      else setNetworkName(`Unknown (Chain ID: ${chainId})`);

      return isSepolia;
    } catch (error) {
      console.error('Error checking network:', error);
      return false;
    }
  };

  // Switch to Sepolia network
  const switchToSepolia = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_CHAIN_ID }],
      });
      setStatus("Switched to Sepolia Testnet!");
      await checkNetwork();
      return true;
    } catch (switchError) {
      // If network doesn't exist, try to add it
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [SEPOLIA_NETWORK],
          });
          setStatus("Sepolia network added! Please switch manually.");
          return false;
        } catch (addError) {
          setStatus("Failed to add Sepolia network: " + addError.message);
          return false;
        }
      } else {
        setStatus("Failed to switch network: " + switchError.message);
        return false;
      }
    }
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        // Request account access
        await window.ethereum.request({ method: 'eth_requestAccounts' });

        // Check if we're on Sepolia
        const isOnSepolia = await checkNetwork();
        if (!isOnSepolia) {
          setStatus("Please switch to Sepolia Testnet");
          const switched = await switchToSepolia();
          if (!switched) return; // Wait for user to manually switch
        }

        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();

        // Get account balance
        const balanceWei = await provider.getBalance(address);
        const balanceEth = ethers.formatEther(balanceWei);
        setBalance(parseFloat(balanceEth).toFixed(4));

        setAccount(address);

        // Create contract instance
        const tempContract = new ethers.Contract(contractAddress, contractABI, signer);
        setContract(tempContract);
        setStatus("Connected to Sepolia Testnet!");
      } catch (error) {
        console.error(error);
        setStatus("Connection error: " + (error.reason || error.message));
      }
    } else {
      alert("Please install MetaMask!");
    }
  };

const handleAddRecord = async () => {
    if (!contract) {
      setStatus("Please connect your wallet first!");
      return;
    }

    if (!proof || proof.length <= 3) {
      setStatus("Proof must be longer than 3 characters!");
      return;
    }

    if (!ipfsLink) {
      setStatus("Please enter an IPFS link!");
      return;
    }

    try {
      setStatus("Estimating gas and sending transaction...");

      // Estimate gas first
      const gasEstimate = await contract.addMedicalRecord.estimateGas(proof, ipfsLink);
      console.log("Estimated gas:", gasEstimate.toString());

      // Send transaction with estimated gas + buffer
      // eslint-disable-next-line no-undef
      const gasWithBuffer = (gasEstimate * BigInt(120)) / BigInt(100); // 20% buffer
      const tx = await contract.addMedicalRecord(proof, ipfsLink, {
        gasLimit: gasWithBuffer
      });

      console.log("Transaction hash:", tx.hash);
      setStatus(`Transaction sent! Hash: ${tx.hash.substring(0, 10)}...`);

      // Wait for confirmation
      const receipt = await tx.wait();
      console.log("Transaction confirmed:", receipt);

      setStatus("Medical record saved successfully!");
      alert("Success! Medical record saved to blockchain.");
    } catch (error) {
      console.error("Transaction failed:", error);

      let errorMessage = "Transaction failed: ";
      if (error.reason) {
        errorMessage += error.reason;
      } else if (error.message.includes("insufficient funds")) {
        errorMessage += "Insufficient funds for gas. Get Sepolia ETH from https://sepoliafaucet.com";
      } else if (error.message.includes("user rejected")) {
        errorMessage += "Transaction rejected by user";
      } else {
        errorMessage += error.message;
      }

      setStatus(errorMessage);
    }
  };

  const handlePay = async () => {
    if (!contract) {
      setStatus("Please connect your wallet first!");
      return;
    }

    try {
      setStatus("Processing payment...");

      // Check balance before sending
      const provider = new ethers.BrowserProvider(window.ethereum);
      const balance = await provider.getBalance(account);
      const paymentAmount = ethers.parseEther("0.001");

      if (balance < paymentAmount) {
        setStatus("Insufficient balance! Need at least 0.001 ETH");
        return;
      }

      const tx = await contract.payForConsultation({
        value: paymentAmount,
        gasLimit: 100000 // Simple payment transaction
      });

      console.log("Payment transaction hash:", tx.hash);
      setStatus(`Payment sent! Hash: ${tx.hash.substring(0, 10)}...`);

      await tx.wait();
      setStatus("Payment successful!");

      // Update balance
      const newBalance = await provider.getBalance(account);
      setBalance(ethers.formatEther(newBalance).substring(0, 6));

    } catch (error) {
      console.error("Payment failed:", error);

      let errorMessage = "Payment failed: ";
      if (error.message.includes("insufficient funds")) {
        errorMessage += "Insufficient funds. Get Sepolia ETH from https://sepoliafaucet.com";
      } else if (error.message.includes("user rejected")) {
        errorMessage += "Transaction rejected by user";
      } else {
        errorMessage += error.reason || error.message;
      }

      setStatus(errorMessage);
    }
  };

  const handleGetRecord = async () => {
    if (!contract) {
      setStatus("Please connect your wallet first!");
      return;
    }

    try {
      setStatus("Retrieving your medical record...");
      const record = await contract.getMyRecord();
      setMyRecord(record);
      setStatus("Medical record retrieved successfully!");
    } catch (error) {
      console.error("Failed to get record:", error);
      if (error.reason && error.reason.includes("Nu ai dosar medical")) {
        setStatus("No medical record found for this account.");
        setMyRecord("");
      } else {
        setStatus("Failed to retrieve record: " + (error.reason || error.message));
      }
    }
  };

  return (
    <div style={{ textAlign: "center", padding: "50px" }}>
      <h1>Platformă Medicală</h1>
      <p style={{color: "green"}}>Contract Activ: {contractAddress}</p>
      
      {!account ? (
        <div style={{textAlign: "center"}}>
          <button onClick={connectWallet} style={{padding: "15px 30px", fontSize: "18px", backgroundColor: "#007bff", color: "white", border: "none", borderRadius: "5px", cursor: "pointer"}}>
            Connect MetaMask Wallet
          </button>
          <p style={{marginTop: "20px", color: "#666"}}>Make sure MetaMask is set to Sepolia Testnet</p>
        </div>
      ) : (
        <div>
          <div style={{backgroundColor: "#f8f9fa", padding: "15px", borderRadius: "10px", marginBottom: "20px"}}>
            <p><strong>Connected Account:</strong> {account}</p>
            <p><strong>Network:</strong> {networkName}</p>
            <p><strong>Balance:</strong> {balance} ETH</p>
            <p><strong>Status:</strong> {status}</p>
          </div>
          
          <div style={{border: "2px solid #007bff", borderRadius: "10px", padding: "30px", margin: "20px auto", maxWidth: "500px"}}>
            <h3>1. Adaugă Dosar (ZK Proof)</h3>
            
            <input 
              placeholder="IPFS Link (ex: fisa_pacient_1)" 
              value={ipfsLink}
              onChange={(e) => setIpfsLink(e.target.value)}
              style={{display: "block", margin: "10px auto", padding: "10px", width: "80%"}}
            />
            
            <input 
              placeholder="Dovada ZK (orice text)" 
              value={proof}
              onChange={(e) => setProof(e.target.value)}
              style={{display: "block", margin: "10px auto", padding: "10px", width: "80%"}}
            />
            
            <button 
                onClick={handleAddRecord}
                style={{backgroundColor: "#28a745", color: "white", padding: "10px 20px", border: "none", cursor: "pointer"}}
            >
                Salvează pe Blockchain
            </button>
          </div>

          <div style={{border: "1px solid #ccc", padding: "20px", margin: "20px auto", maxWidth: "500px"}}>
            <h3>2. Pay Consultation Fee</h3>
            <p>Cost: 0.001 ETH</p>
            <button onClick={handlePay} style={{backgroundColor: "#28a745", color: "white", padding: "10px 20px", border: "none", cursor: "pointer"}}>
              Pay 0.001 ETH
            </button>
          </div>

          <div style={{border: "1px solid #ccc", padding: "20px", margin: "20px auto", maxWidth: "500px"}}>
            <h3>3. View My Medical Record</h3>
            <button onClick={handleGetRecord} style={{backgroundColor: "#17a2b8", color: "white", padding: "10px 20px", border: "none", cursor: "pointer"}}>
              Get My Record
            </button>
            {myRecord && (
              <div style={{marginTop: "15px", padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "5px"}}>
                <strong>Your Medical Record:</strong><br />
                {myRecord}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}

export default App;