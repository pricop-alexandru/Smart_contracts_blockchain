const { ethers } = require("hardhat");
const { run } = require("hardhat");

async function main() {
  console.log("Deploying MedicalPlatform contract...");

  // Get the ContractFactory and Signers here.
  const MedicalPlatform = await ethers.getContractFactory("MedicalPlatform");

  // Deploy contract
  const medicalPlatform = await MedicalPlatform.deploy();

  await medicalPlatform.waitForDeployment();

  const contractAddress = await medicalPlatform.getAddress();
  console.log("MedicalPlatform deployed to:", contractAddress);

  // Verify the contract on Etherscan (optional)
  if (process.env.ETHERSCAN_API_KEY) {
    console.log("Verifying contract on Etherscan...");
    try {
      await run("verify:verify", {
        address: contractAddress,
        constructorArguments: [],
      });
      console.log("Contract verified successfully!");
    } catch (error) {
      console.log("Verification failed:", error.message);
    }
  }

  console.log("Deployment completed!");
  console.log("Contract address:", contractAddress);
  console.log("Update your frontend App.js with this address!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
