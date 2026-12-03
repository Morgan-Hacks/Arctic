-- A readable route is an optional alias; the random code remains stable and
-- continues to be the form's internal identity and fallback share URL.
ALTER TABLE applications.forms
    ADD COLUMN alias text,
    ADD CONSTRAINT forms_alias_shape_check CHECK (
        alias IS NULL OR (
            alias ~ '^[a-z][a-z0-9-]{1,39}$'
            AND alias !~ '^[abcdefghijkmnpqrstuvwxyz23456789]{7}$'
            AND alias NOT IN (
                'api', 'link-preview', 'favicon', 'icon', 'apple-icon',
                'opengraph-image', 'robots', 'sitemap', 'manifest'
            )
        )
    );

CREATE UNIQUE INDEX forms_alias_unique
    ON applications.forms (alias) WHERE alias IS NOT NULL;
