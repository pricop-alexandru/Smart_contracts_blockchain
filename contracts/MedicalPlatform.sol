// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

// CONTRACT 1: Simulator zkSNARK
contract ZkVerifierSim {
    function verifyProof(string memory _proof) external pure returns (bool) {
        // Logica: lungime > 3 caractere
        return bytes(_proof).length > 3;
    }
}

// CONTRACT 2: Platforma Medicala
contract MedicalPlatform {
    address public owner;
    ZkVerifierSim public verifierContract; 
    uint256 public constant CONSULTATION_FEE = 0.001 ether;

    struct PatientData {
        string ipfsHash;
        bool exists;
    }

    mapping(address => PatientData) private records;

    event RecordUpdated(address indexed patient, string newHash);
    event DoctorPaid(address patient, uint256 amount);

    constructor() {
        owner = msg.sender;
        // --- MODIFICARE: Creăm Verificatorul AUTOMAT aici ---
        // Nu mai depindem de copy-paste manual
        verifierContract = new ZkVerifierSim(); 
    }

    function addMedicalRecord(string memory _proof, string memory _ipfsHash) external {
        // Apelam verificatorul creat automat
        bool isValid = verifierContract.verifyProof(_proof);
        require(isValid, "Eroare: Dovada ZK e prea scurta (scrie >3 caractere)");

        records[msg.sender] = PatientData(_ipfsHash, true);
        emit RecordUpdated(msg.sender, _ipfsHash);
    }

    function getMyRecord() external view returns (string memory) {
        require(records[msg.sender].exists, "Nu ai dosar medical.");
        return records[msg.sender].ipfsHash;
    }

    function payForConsultation() external payable {
        require(msg.value >= CONSULTATION_FEE, "Suma prea mica!");
        emit DoctorPaid(msg.sender, msg.value);
    }
    
    function withdrawFunds() external {
        require(msg.sender == owner);
        payable(owner).transfer(address(this).balance);
    }
}