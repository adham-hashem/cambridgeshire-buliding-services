/*
  # Link projects to service pages

  Adds what the dashboard needs to publish a project straight to its service page:
    - service_slug        URL slug of the service page the project appears on
    - project_type        'gallery' or 'before_after'
    - before_image_paths  one or more "before" photos, in display order
    - after_image_paths   one or more "after" photos, in display order
    - image_meta          per-photo width, height, alt text and smaller copies

  Nothing is removed. Existing columns stay in use for the cover, gallery and single before/after photos.
  Security: the existing row level security policies on projects already cover the new columns.
*/

ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS service_slug text,
  ADD COLUMN IF NOT EXISTS project_type text NOT NULL DEFAULT 'gallery',
  ADD COLUMN IF NOT EXISTS before_image_paths text[],
  ADD COLUMN IF NOT EXISTS after_image_paths text[],
  ADD COLUMN IF NOT EXISTS image_meta jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_project_type_check;
ALTER TABLE projects ADD CONSTRAINT projects_project_type_check CHECK (project_type IN ('gallery', 'before_after'));

CREATE INDEX IF NOT EXISTS idx_projects_service_slug ON projects(service_slug);

-- Show the projects that already exist on the matching service page.
-- The media wall and pergola projects match none of the 24 services, so they stay on the Projects page only.
UPDATE projects AS p
SET service_slug = m.slug
FROM (VALUES
  ('138312de-91d8-4a11-b2e2-295a19cccbf8'::uuid, 'floor-tiling-cambridge'),
  ('69c6b393-78c5-4c1e-9b6a-8f655d625507'::uuid, 'kitchen-renovation-cambridge'),
  ('3dd3e0d6-e5f7-4583-8a41-6ad889765975'::uuid, 'bathroom-renovation-cambridge'),
  ('651493d9-299c-43e4-a430-ae23536658c5'::uuid, 'bathroom-renovation-cambridge'),
  ('06c96c63-05be-4665-b6ee-20ba3592b396'::uuid, 'bathroom-renovation-cambridge'),
  ('8e89435f-c343-484d-a800-f6be2db2bc49'::uuid, 'tiling-services-cambridge'),
  ('bb490d3d-375b-48aa-84c4-03c89bdfecaa'::uuid, 'tiling-services-cambridge'),
  ('3ea04ba4-33fc-4c9a-bcc8-5e5464f337e3'::uuid, 'upvc-window-installation-cambridge'),
  ('28df568b-47aa-4fde-b4e7-f69d387b5ec3'::uuid, 'upvc-window-installation-cambridge'),
  ('077312e6-e483-4679-936e-ded80d3b7c42'::uuid, 'upvc-window-installation-cambridge'),
  ('a295e691-057f-487f-ac52-389a42e84d2c'::uuid, 'wooden-fence-installation-cambridge'),
  ('1fdd087e-1a72-4019-8066-de480b594fd2'::uuid, 'wooden-fence-installation-cambridge')
) AS m(id, slug)
WHERE p.id = m.id AND p.service_slug IS NULL;
