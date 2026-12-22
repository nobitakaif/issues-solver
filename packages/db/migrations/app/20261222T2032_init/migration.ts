#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/b84d315c57b37bd55e7f6a86be425c6c3b51c4aba52b3e1a9c3f0b04c7d7f038/contract';
import endContract from '../../snapshots/b84d315c57b37bd55e7f6a86be425c6c3b51c4aba52b3e1a9c3f0b04c7d7f038/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Installation',
        columns: [
          col('accountLogin', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('githubInstallationId', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('userId', 'character(26)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 26 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Job',
        columns: [
          col('attempts', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('costUSD', 'numeric', { codecRef: { codecId: 'pg/numeric-bignumber@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('error', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('issueNumber', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('issueTitle', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('prNumber', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('prURL', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('repositoryId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('queued'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Job_status_check_0e8c4462',
            sql`"status" IN ('queued', 'running', 'needs_info', 'pr_opened', 'merged', 'closed', 'failed')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Repository',
        columns: [
          col('defaultBranch', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('enabled', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('fullName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('githubRepoId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('installationId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('triggerLabel', 'text', {
            notNull: true,
            default: lit('ai-fix'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'User',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('githubUserId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('googleId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Installation',
        constraint: 'Installation_githubInstallationId_key',
        columns: ['githubInstallationId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Repository',
        constraint: 'Repository_githubRepoId_key',
        columns: ['githubRepoId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_email_key',
        columns: ['email'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_githubUserId_key',
        columns: ['githubUserId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_googleId_key',
        columns: ['googleId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Installation',
        index: 'Installation_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Job',
        index: 'Job_repositoryId_idx_dce7a8ba',
        columns: ['repositoryId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Job',
        index: 'Job_repositoryId_prNumber_idx_59f090b4',
        columns: ['repositoryId', 'prNumber'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Job',
        index: 'one_active_job_c93829aa',
        columns: ['repositoryId', 'issueNumber'],
        extras: { where: sql`status IN ('queued', 'running')`, unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'Repository',
        index: 'Repository_installationId_idx_17db6dbe',
        columns: ['installationId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Installation',
        foreignKey: {
          name: 'Installation_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Job',
        foreignKey: {
          name: 'Job_repositoryId_fkey',
          columns: ['repositoryId'],
          references: { schema: 'public', table: 'Repository', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Repository',
        foreignKey: {
          name: 'Repository_installationId_fkey',
          columns: ['installationId'],
          references: { schema: 'public', table: 'Installation', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
