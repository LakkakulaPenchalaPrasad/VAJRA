"""add_soft_delete_to_scans

Revision ID: a1b2c3d4e5f6
Revises: 63f71c504237
Create Date: 2026-12-03 03:40:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a1b2c3d4e5f6'
down_revision: Union[str, Sequence[str], None] = '63f71c504237'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add soft-delete audit columns to scans table."""
    with op.batch_alter_table('scans', schema=None) as batch_op:
        batch_op.add_column(
            sa.Column('is_deleted', sa.Boolean(), nullable=False, server_default=sa.false())
        )
        batch_op.add_column(
            sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True)
        )
        batch_op.create_index(batch_op.f('ix_scans_is_deleted'), ['is_deleted'], unique=False)


def downgrade() -> None:
    """Remove soft-delete audit columns from scans table."""
    with op.batch_alter_table('scans', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_scans_is_deleted'))
        batch_op.drop_column('deleted_at')
        batch_op.drop_column('is_deleted')
