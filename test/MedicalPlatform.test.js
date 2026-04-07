const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MedicalPlatform", function () {
  let medicalPlatform;
  let owner, patient1, patient2;
  const CONSULTATION_FEE = ethers.parseEther("0.001");

  beforeEach(async function () {
    [owner, patient1, patient2] = await ethers.getSigners();

    const MedicalPlatform = await ethers.getContractFactory("MedicalPlatform");
    medicalPlatform = await MedicalPlatform.deploy();
    await medicalPlatform.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await medicalPlatform.owner()).to.equal(owner.address);
    });

    it("Should deploy ZkVerifierSim contract", async function () {
      const verifierAddress = await medicalPlatform.verifierContract();
      expect(verifierAddress).to.not.equal(ethers.ZeroAddress);
    });
  });

  describe("Medical Records", function () {
    it("Should add medical record with valid proof", async function () {
      const proof = "valid_proof_longer_than_3_chars";
      const ipfsHash = "QmTest123";

      await expect(medicalPlatform.connect(patient1).addMedicalRecord(proof, ipfsHash))
        .to.emit(medicalPlatform, "RecordUpdated")
        .withArgs(patient1.address, ipfsHash);

      const record = await medicalPlatform.connect(patient1).getMyRecord();
      expect(record).to.equal(ipfsHash);
    });

    it("Should reject proof shorter than 4 characters", async function () {
      const shortProof = "abc";
      const ipfsHash = "QmTest123";

      await expect(
        medicalPlatform.connect(patient1).addMedicalRecord(shortProof, ipfsHash)
      ).to.be.revertedWith("Eroare: Dovada ZK e prea scurta (scrie >3 caractere)");
    });

    it("Should reject getting record for non-existent patient", async function () {
      await expect(
        medicalPlatform.connect(patient1).getMyRecord()
      ).to.be.revertedWith("Nu ai dosar medical.");
    });
  });

  describe("Payments", function () {
    it("Should accept consultation payment", async function () {
      await expect(
        medicalPlatform.connect(patient1).payForConsultation({ value: CONSULTATION_FEE })
      ).to.emit(medicalPlatform, "DoctorPaid")
      .withArgs(patient1.address, CONSULTATION_FEE);
    });

    it("Should reject insufficient payment", async function () {
      const insufficientAmount = ethers.parseEther("0.0005");

      await expect(
        medicalPlatform.connect(patient1).payForConsultation({ value: insufficientAmount })
      ).to.be.revertedWith("Suma prea mica!");
    });

    it("Should allow owner to withdraw funds", async function () {
      // First make a payment
      await medicalPlatform.connect(patient1).payForConsultation({ value: CONSULTATION_FEE });

      const initialBalance = await ethers.provider.getBalance(owner.address);

      await medicalPlatform.connect(owner).withdrawFunds();

      const finalBalance = await ethers.provider.getBalance(owner.address);
      expect(finalBalance).to.be.gt(initialBalance);
    });

    it("Should reject withdrawal from non-owner", async function () {
      await expect(
        medicalPlatform.connect(patient1).withdrawFunds()
      ).to.be.reverted; // No specific message, just reverts
    });
  });
});
