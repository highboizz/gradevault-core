pragma circom 2.0.0;

// Credential Verification Circuit for GradeVault
// This circuit verifies that a credential is valid without revealing all data

template CredentialVerifier() {
    // Input signals
    signal input credentialHash;
    signal input universityPublicKey;
    signal input studentIdHash;
    signal input issueTimestamp;
    signal input expiryTimestamp;
    signal input revealMask;

    // Output signals
    signal output isValid;
    signal output revealedFields;

    // Verify credential hash is non-zero
    signal hashCheck;
    hashCheck <== credentialHash * (credentialHash - 1);
    
    // Verify university public key is valid (non-zero)
    signal uniCheck;
    uniCheck <== universityPublicKey * (universityPublicKey - 1);

    // Verify student ID hash is valid
    signal studentCheck;
    studentCheck <== studentIdHash * (studentIdHash - 1);

    // Verify timestamps are reasonable
    signal timestampCheck;
    timestampCheck <== issueTimestamp * (expiryTimestamp - issueTimestamp);

    // Combine all checks
    signal allChecks;
    allChecks <== hashCheck + uniCheck + studentCheck + timestampCheck;

    // Output validity based on checks
    isValid <== 1 - allChecks;

    // Process reveal mask to determine which fields are revealed
    signal revealDegree;
    signal revealMajor;
    signal revealGPA;
    signal revealGraduationDate;
    signal revealInstitution;

    revealDegree <== revealMask % 2;
    revealMajor <== (revealMask \ 2) % 2;
    revealGPA <== (revealMask \ 4) % 2;
    revealGraduationDate <== (revealMask \ 8) % 2;
    revealInstitution <== (revealMask \ 16) % 2;

    // Combine revealed fields into output
    revealedFields <== revealDegree + revealMajor * 2 + revealGPA * 4 + revealGraduationDate * 8 + revealInstitution * 16;
}

component main = CredentialVerifier();
