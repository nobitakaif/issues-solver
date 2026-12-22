
use uuid::Uuid;
use sqlx::types::chrono::{self, Utc};
use sqlx::PgPool;

#[derive(Debug, Clone, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
pub struct User {
    pub created_at: chrono::DateTime<chrono::Utc>,
    pub email: String,
    pub github_user_id: Option<String>,
    pub google_id: String,
    pub id: uuid::Uuid,
    pub name: Option<String>,
    pub phone: Option<String>,
}


impl User{
    pub async fn create(
        pool : &PgPool,
        google_id : & str,
        email : &str,
        github_user_id : Option<&str>,
        name : Option<&str>,
        phone : Option<&str>
    ) -> Result<User, sqlx::Error>{
        sqlx::query_as::<_, User>(
            r#"
                INSERT INTO "User" (id, "googleId", "githubUserId", email, name, phone, "createdAt") VALUES ( $1, $2, $3, $4, $5, $6, $7)
                RETURNING *
            "#,
        ).bind(Uuid::now_v7())
        .bind(google_id)
        .bind(github_user_id)
        .bind(email)
        .bind(name)
        .bind(phone)
        .bind(Utc::now())
        .fetch_one(pool).await
    }
}