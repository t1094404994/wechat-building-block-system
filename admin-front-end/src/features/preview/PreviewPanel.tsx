import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { PREVIEW_BASE_URL } from '../../config/env';
import { api } from '../../lib/api';
import { useAuth } from '../../app/AuthProvider';

interface PreviewPanelProps {
  slug: string;
  token: string;
  mode: 'draft' | 'published';
  onModeChange: (mode: 'draft' | 'published') => void;
}

export function PreviewPanel({ slug, token, mode, onModeChange }: PreviewPanelProps) {
  const { tenantId, user } = useAuth();
  const effectiveTenantId = user?.role === 'SUPER_ADMIN' ? tenantId : user?.tenantId || tenantId;
  const [previewSlug, setPreviewSlug] = useState(slug);

  useEffect(() => {
    setPreviewSlug(slug);
  }, [slug]);

  const { data: pagesData } = useQuery({
    queryKey: ['pages', effectiveTenantId],
    queryFn: () => api.getPages(),
    enabled: Boolean(effectiveTenantId),
  });

  const previewUrl = useMemo(() => {
    const params = new URLSearchParams({
      slug: previewSlug,
      preview: '1',
      token,
      mode,
      t: String(Date.now()),
    });
    if (effectiveTenantId) params.set('tenantId', effectiveTenantId);
    return `${PREVIEW_BASE_URL}/pages/dynamic/index?${params.toString()}`;
  }, [previewSlug, token, mode, effectiveTenantId]);

  const pageOptions = pagesData?.pages?.length
    ? pagesData.pages
    : [{ slug, title: slug, id: 'current' }];

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="subtitle2">H5 预览</Typography>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={mode}
            onChange={(_, v) => v && onModeChange(v)}
          >
            <ToggleButton value="draft">草稿</ToggleButton>
            <ToggleButton value="published">已发布</ToggleButton>
          </ToggleButtonGroup>
        </Box>
        <FormControl size="small" fullWidth>
          <InputLabel>切换页面</InputLabel>
          <Select
            label="切换页面"
            value={previewSlug}
            onChange={(e) => setPreviewSlug(e.target.value)}
          >
            {pageOptions.map((p) => (
              <MenuItem key={p.slug} value={p.slug}>
                {p.title} ({p.slug})
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
      <Box
        sx={{
          flex: 1,
          border: '1px solid #ddd',
          borderRadius: 1,
          overflow: 'hidden',
          bgcolor: '#fff',
          minHeight: 400,
        }}
      >
        <iframe
          key={previewUrl}
          title="preview"
          src={previewUrl}
          style={{ width: '100%', height: '100%', border: 'none', minHeight: 400 }}
        />
      </Box>
    </Box>
  );
}
