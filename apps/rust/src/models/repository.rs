#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Repository {
    default_branch: String,
    enabled: bool,
    full_name: String,
    github_repo_id: String,
    id: uuid::Uuid,
    installation_id: uuid::Uuid,
    trigger_label: String,
}
