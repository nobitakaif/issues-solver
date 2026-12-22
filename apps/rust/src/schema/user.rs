
use serde::{Deserialize, Serialize};
use sqlx::types::chrono;
use uuid::Uuid;

use crate::models::User;


#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateUserRequest{
    pub google_id : String,
    pub email : String,
    pub github_user_id : Option<String>,
    pub name : Option<String>,
    pub phone : Option<String>
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateUserResponse{
    pub id : Uuid,
    pub google_id : String,
    pub email : String,
    pub github_user_id  : Option<String>,
    pub name : Option<String>,
    pub phone : Option<String>,
    pub created_at : chrono::DateTime<chrono::Utc>
}

impl From<User> for CreateUserResponse{
    fn from(u: User) -> Self {
        Self { id: u.id, google_id: u.google_id, email: u.email, github_user_id: u.github_user_id, name: u.name, phone: u.phone, created_at: u.created_at }
    }
}

