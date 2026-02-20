CREATE TABLE IF NOT EXISTS low_category_hierarchy_node
(
    id                   BIGSERIAL PRIMARY KEY,
    root_low_category_id BIGINT  NOT NULL,
    parent_node_id       BIGINT,
    low_category_id      BIGINT  NOT NULL,
    order_position       INTEGER NOT NULL DEFAULT 0,
    days_after           INTEGER NOT NULL DEFAULT 1,
    is_active            INTEGER NOT NULL DEFAULT 1,
    insuser              VARCHAR(50),
    upduser              VARCHAR(50),
    instime              TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updtime              TIMESTAMP,
    isdeleted            INTEGER   DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_lchn_root_low_category_id ON low_category_hierarchy_node (root_low_category_id);
CREATE INDEX IF NOT EXISTS idx_lchn_parent_node_id ON low_category_hierarchy_node (parent_node_id);
CREATE INDEX IF NOT EXISTS idx_lchn_low_category_id ON low_category_hierarchy_node (low_category_id);
CREATE INDEX IF NOT EXISTS idx_lchn_is_active ON low_category_hierarchy_node (is_active);

DO
$$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE constraint_name = 'fk_lchn_root_low_category'
    ) THEN
        ALTER TABLE low_category_hierarchy_node
            ADD CONSTRAINT fk_lchn_root_low_category
                FOREIGN KEY (root_low_category_id)
                    REFERENCES low_category (id)
                    ON DELETE CASCADE;
    END IF;
END
$$;

DO
$$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE constraint_name = 'fk_lchn_parent_node'
    ) THEN
        ALTER TABLE low_category_hierarchy_node
            ADD CONSTRAINT fk_lchn_parent_node
                FOREIGN KEY (parent_node_id)
                    REFERENCES low_category_hierarchy_node (id)
                    ON DELETE CASCADE;
    END IF;
END
$$;

DO
$$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE constraint_name = 'fk_lchn_low_category'
    ) THEN
        ALTER TABLE low_category_hierarchy_node
            ADD CONSTRAINT fk_lchn_low_category
                FOREIGN KEY (low_category_id)
                    REFERENCES low_category (id);
    END IF;
END
$$;
