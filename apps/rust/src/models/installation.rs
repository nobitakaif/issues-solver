use sea_orm::sea_query::value::prelude::chrono;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Installation {
    account_login: String,
    created_at: chrono::DateTime<chrono::Utc>,
    github_installation_id: String,
    id: uuid::Uuid,
    user_id: uuid::Uuid,
}
