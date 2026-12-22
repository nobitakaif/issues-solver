use sea_orm::sea_query::value::prelude::chrono;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Job {
    attempts: i32,
    created_at: chrono::DateTime<chrono::Utc>,
    error: Option<String>,
    id: uuid::Uuid,
    issue_number: i32,
    issue_title: String,
    pr_number: Option<i32>,
    pr_url: Option<String>,
    repository_id: uuid::Uuid,
    status: String,
    updated_at: chrono::DateTime<chrono::Utc>,
}
