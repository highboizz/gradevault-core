# Zero-Knowledge Proof Circuits for GradeVault

This directory contains Circom circuits for generating zero-knowledge proofs that enable privacy-preserving credential verification.

## Circuit: credential.circom

The `credential.circom` circuit verifies the validity of a credential without revealing all sensitive information.

### Inputs

- `credentialHash`: Hash of the credential data
- `universityPublicKey`: Public key of the issuing university
- `studentIdHash`: Hash of the student identifier
- `issueTimestamp`: Timestamp when credential was issued
- `expiryTimestamp`: Timestamp when credential expires (if applicable)
- `revealMask`: Bitmask indicating which fields to reveal

### Outputs

- `isValid`: Boolean indicating if the credential is valid
- `revealedFields`: Bitmask of revealed fields

### Reveal Mask

The reveal mask is a bitmask where each bit represents a field:
- Bit 0: Degree name
- Bit 1: Major
- Bit 2: GPA
- Bit 3: Graduation date
- Bit 4: Institution name

## Compilation

To compile the circuit:

```bash
# Install circom
npm install -g circom

# Compile the circuit
circom credential.circom --r1cs --wasm --sym --c

# Generate proving and verification keys
snarkjs groth16 setup credential.r1cs pot.ptau credential_0000.zkey
snarkjs zkey contribute credential_0000.zkey credential_final.zkey
snarkjs zkey export verificationkey credential_final.zkey verification_key.json
```

## Usage

### Generate Proof

```bash
snarkjs groth16 fullprove input.json credential.wasm credential_final.zkey proof.json public.json
```

### Verify Proof

```bash
snarkjs groth16 verify verification_key.json public.json proof.json
```

## Security Considerations

- The circuit should be audited by security experts before production use
- Use a trusted setup ceremony for generating proving keys
- Keep the proving key secure and private
- The verification key can be made public
