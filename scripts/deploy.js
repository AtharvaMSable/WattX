const hre = require("hardhat");

async function main() {
  console.log("Deploying EnergyTrading contract...");

  // Get the contract factory
  const EnergyTrading = await hre.ethers.getContractFactory("EnergyTrading");

  // Deploy the contract
  const energyTrading = await EnergyTrading.deploy();

  // Wait for deployment to complete
  await energyTrading.waitForDeployment();

  const contractAddress = await energyTrading.getAddress();
  
  console.log("EnergyTrading contract deployed to:", contractAddress);

  // Wait for a few block confirmations before verification
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("Waiting for block confirmations...");
    await energyTrading.deploymentTransaction().wait(6);

    // Verify the contract on Etherscan
    try {
      console.log("Verifying contract...");
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: [],
      });
      console.log("Contract verified successfully");
    } catch (error) {
      console.log("Error verifying contract:", error.message);
    }
  }

  // Save deployment info
  const fs = require('fs');
  const deploymentInfo = {
    network: hre.network.name,
    contractAddress: contractAddress,
    deploymentTime: new Date().toISOString(),
    deployer: (await hre.ethers.getSigners())[0].address
  };

  fs.writeFileSync(
    `./deployments/${hre.network.name}-deployment.json`,
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("Deployment info saved to:", `./deployments/${hre.network.name}-deployment.json`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
