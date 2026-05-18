#![no_std]
use soroban_sdk::{contract, contractimpl, Address, Env, String, Vec, Map};

#[contract]
pub struct GradeVaultContract;

// Credential types
#[derive(Clone)]
pub enum CredentialType {
    Transcript,
    Degree,
    Certificate,
    CourseCompletion,
}

// Credential data structure
#[derive(Clone)]
pub struct Credential {
    pub id: String,
    pub university_id: Address,
    pub student_id: String,
    pub credential_type: CredentialType,
    pub ipfs_hash: String,
    pub issue_date: u64,
    pub expiry_date: Option<u64>,
    pub is_revoked: bool,
    pub metadata: Map<String, String>,
}

#[contractimpl]
impl GradeVaultContract {
    // Register a university
    pub fn register_university(env: Env, university_address: Address, university_name: String) {
        // Check if caller is admin (simplified - in production use proper auth)
        let universities_key = String::from_slice(&env, b"universities");
        let mut universities: Map<Address, String> = env.storage().get(&universities_key).unwrap_or(Map::new(&env));
        
        universities.set(university_address.clone(), university_name);
        env.storage().set(&universities_key, &universities);
    }

    // Check if university is registered
    pub fn is_university_registered(env: Env, university_address: Address) -> bool {
        let universities_key = String::from_slice(&env, b"universities");
        let universities: Map<Address, String> = env.storage().get(&universities_key).unwrap_or(Map::new(&env));
        
        universities.contains_key(university_address)
    }

    // Issue a credential
    pub fn issue_credential(
        env: Env,
        university_address: Address,
        student_id: String,
        credential_type: CredentialType,
        ipfs_hash: String,
        metadata: Map<String, String>,
        expiry_date: Option<u64>,
    ) -> String {
        // Verify university is registered
        if !Self::is_university_registered(env.clone(), university_address.clone()) {
            panic!("University not registered");
        }

        // Generate credential ID
        let credential_id = format!("{}-{}-{}", 
            university_address.to_string(),
            student_id,
            env.ledger().timestamp()
        );

        let credential = Credential {
            id: credential_id.clone(),
            university_id: university_address,
            student_id,
            credential_type,
            ipfs_hash,
            issue_date: env.ledger().timestamp(),
            expiry_date,
            is_revoked: false,
            metadata,
        };

        // Store credential
        let credentials_key = String::from_slice(&env, b"credentials");
        let mut credentials: Map<String, Credential> = env.storage().get(&credentials_key).unwrap_or(Map::new(&env));
        credentials.set(credential_id.clone(), credential);
        env.storage().set(&credentials_key, &credentials);

        // Add to student's credentials list
        let student_creds_key = format!("student_{}", student_id);
        let mut student_creds: Vec<String> = env.storage().get(&student_creds_key).unwrap_or(Vec::new(&env));
        student_creds.push_back(credential_id.clone());
        env.storage().set(&student_creds_key, &student_creds);

        credential_id
    }

    // Verify a credential
    pub fn verify_credential(env: Env, credential_id: String) -> bool {
        let credentials_key = String::from_slice(&env, b"credentials");
        let credentials: Map<String, Credential> = env.storage().get(&credentials_key).unwrap_or(Map::new(&env));
        
        match credentials.get(credential_id) {
            Some(credential) => {
                // Check if revoked
                if credential.is_revoked {
                    return false;
                }
                
                // Check if expired
                if let Some(expiry) = credential.expiry_date {
                    if env.ledger().timestamp() > expiry {
                        return false;
                    }
                }
                
                true
            }
            None => false,
        }
    }

    // Get credential details
    pub fn get_credential(env: Env, credential_id: String) -> Option<Credential> {
        let credentials_key = String::from_slice(&env, b"credentials");
        let credentials: Map<String, Credential> = env.storage().get(&credentials_key).unwrap_or(Map::new(&env));
        
        credentials.get(credential_id)
    }

    // Revoke a credential (university only)
    pub fn revoke_credential(env: Env, university_address: Address, credential_id: String) {
        let credentials_key = String::from_slice(&env, b"credentials");
        let mut credentials: Map<String, Credential> = env.storage().get(&credentials_key).unwrap_or(Map::new(&env));
        
        match credentials.get(credential_id.clone()) {
            Some(mut credential) => {
                // Verify university owns this credential
                if credential.university_id != university_address {
                    panic!("University does not own this credential");
                }
                
                credential.is_revoked = true;
                credentials.set(credential_id, credential);
                env.storage().set(&credentials_key, &credentials);
            }
            None => panic!("Credential not found"),
        }
    }

    // Get all credentials for a student
    pub fn get_student_credentials(env: Env, student_id: String) -> Vec<String> {
        let student_creds_key = format!("student_{}", student_id);
        env.storage().get(&student_creds_key).unwrap_or(Vec::new(&env))
    }

    // Get university credentials count
    pub fn get_university_credential_count(env: Env, university_address: Address) -> u32 {
        let credentials_key = String::from_slice(&env, b"credentials");
        let credentials: Map<String, Credential> = env.storage().get(&credentials_key).unwrap_or(Map::new(&env));
        
        let mut count = 0;
        for (_, credential) in credentials.iter() {
            if credential.university_id == university_address {
                count += 1;
            }
        }
        count
    }
}
