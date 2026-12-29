#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/b468b5c99985dd5d47a2a417503afede1fad4627c79d18392f4f8b09c3de9aa8/contract';
import startContract from '../../snapshots/b468b5c99985dd5d47a2a417503afede1fad4627c79d18392f4f8b09c3de9aa8/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d8db189272adaa532c00f98c2c91fe1ca282b83d1919e0d0d646bfaff2c7d16e/contract';
import endContract from '../../snapshots/d8db189272adaa532c00f98c2c91fe1ca282b83d1919e0d0d646bfaff2c7d16e/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropNotNull({ schema: 'public', table: 'User', column: 'avatarUrl' })];
  }
}

MigrationCLI.run(import.meta.url, M);
