import { Box, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { PREVIEW_BASE_URL } from '../../config/env';

interface PreviewPanelProps {
  slug: string;
  token: string;
  mode: 'draft' | 'published';
  onModeChange: (mode: 'draft' | 'published') => void;
}

export function PreviewPanel({ slug, token, mode, onModeChange }: PreviewPanelProps) {
  const previewUrl = `${PREVIEW_BASE_URL}/pages/dynamic/index?slug=${encodeURIComponent(slug)}&preview=1&token=${encodeURIComponent(token)}&mode=${mode}&t=${Date.now()}`;

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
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
          title="preview"
          src={previewUrl}
          style={{ width: '100%', height: '100%', border: 'none', minHeight: 400 }}
        />
      </Box>
    </Box>
  );
}
