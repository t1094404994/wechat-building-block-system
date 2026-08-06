import {
  Box,
  Button,
  Collapse,
  IconButton,
  Paper,
  TextField,
  FormControlLabel,
  Switch,
  MenuItem,
  Typography,
  Divider,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { useState } from 'react';
import type { BlockNode, BlockStyle, ComponentDefinition } from '@repo/shared';
import {
  getComponentDefinition,
  BLOCK_STYLE_FIELD_KEYS,
  type BlockStyleFieldKey,
} from '@repo/shared';
import { AssetPicker } from '../assets/AssetPicker';

interface PropertyPanelProps {
  block: BlockNode | null;
  onChange: (block: BlockNode) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
}

const STYLE_LABELS: Record<BlockStyleFieldKey, string> = {
  marginTop: '上外边距',
  marginBottom: '下外边距',
  marginLeft: '左外边距',
  marginRight: '右外边距',
  paddingTop: '上内边距',
  paddingBottom: '下内边距',
  paddingLeft: '左内边距',
  paddingRight: '右内边距',
  borderRadius: '圆角',
  backgroundColor: '背景色',
};

function renderField(
  field: ComponentDefinition['propFields'][number],
  value: unknown,
  onChange: (key: string, val: unknown) => void
) {
  switch (field.type) {
    case 'string':
      return (
        <TextField
          key={field.key}
          fullWidth
          size="small"
          label={field.label}
          value={(value as string) ?? ''}
          onChange={(e) => onChange(field.key, e.target.value)}
          margin="dense"
          helperText={field.helperText}
        />
      );
    case 'number':
      return (
        <TextField
          key={field.key}
          fullWidth
          size="small"
          type="number"
          label={field.label}
          value={(value as number) ?? 0}
          inputProps={{ min: field.min, max: field.max }}
          onChange={(e) => onChange(field.key, Number(e.target.value))}
          margin="dense"
        />
      );
    case 'boolean':
      return (
        <FormControlLabel
          key={field.key}
          control={
            <Switch
              checked={Boolean(value)}
              onChange={(e) => onChange(field.key, e.target.checked)}
            />
          }
          label={field.label}
        />
      );
    case 'color':
      return (
        <TextField
          key={field.key}
          fullWidth
          size="small"
          label={field.label}
          type="color"
          value={(value as string) ?? '#000000'}
          onChange={(e) => onChange(field.key, e.target.value)}
          margin="dense"
        />
      );
    case 'select':
      return (
        <TextField
          key={field.key}
          fullWidth
          size="small"
          select
          label={field.label}
          value={String(value ?? '')}
          onChange={(e) => {
            const opt = field.options?.find((o) => String(o.value) === e.target.value);
            onChange(field.key, opt?.value ?? e.target.value);
          }}
          margin="dense"
        >
          {field.options?.map((opt) => (
            <MenuItem key={String(opt.value)} value={String(opt.value)}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>
      );
    case 'url':
      return (
        <Box key={field.key} sx={{ mb: 1 }}>
          <TextField
            fullWidth
            size="small"
            label={field.label}
            value={(value as string) ?? ''}
            onChange={(e) => onChange(field.key, e.target.value)}
            margin="dense"
          />
          <AssetPicker
            onSelect={(url) => onChange(field.key, url)}
            label="从素材库选择"
          />
        </Box>
      );
    case 'json':
      return (
        <TextField
          key={field.key}
          fullWidth
          size="small"
          multiline
          minRows={3}
          maxRows={8}
          label={field.label}
          value={typeof value === 'string' ? value : JSON.stringify(value ?? null, null, 2)}
          onChange={(e) => {
            try {
              onChange(field.key, JSON.parse(e.target.value));
            } catch {
              onChange(field.key, e.target.value);
            }
          }}
          margin="dense"
          helperText={field.helperText}
          sx={{ fontFamily: 'monospace' }}
        />
      );
    default:
      return null;
  }
}

function StyleEditor({
  style,
  onChange,
}: {
  style?: BlockStyle;
  onChange: (style: BlockStyle) => void;
}) {
  const handleStyleChange = (key: BlockStyleFieldKey, val: unknown) => {
    onChange({ ...style, [key]: val === '' ? undefined : val });
  };

  return (
    <Box sx={{ mt: 1 }}>
      {BLOCK_STYLE_FIELD_KEYS.map((key) =>
        key === 'backgroundColor' ? (
          <TextField
            key={key}
            fullWidth
            size="small"
            type="color"
            label={STYLE_LABELS[key]}
            value={style?.[key] ?? '#ffffff'}
            onChange={(e) => handleStyleChange(key, e.target.value)}
            margin="dense"
          />
        ) : (
          <TextField
            key={key}
            fullWidth
            size="small"
            type="number"
            label={STYLE_LABELS[key]}
            value={style?.[key] ?? ''}
            inputProps={{ min: 0, max: key === 'borderRadius' ? 50 : 100 }}
            onChange={(e) =>
              handleStyleChange(key, e.target.value === '' ? undefined : Number(e.target.value))
            }
            margin="dense"
          />
        )
      )}
    </Box>
  );
}

export function PropertyPanel({ block, onChange, onDelete, onDuplicate }: PropertyPanelProps) {
  const [styleOpen, setStyleOpen] = useState(false);

  if (!block) {
    return (
      <Paper sx={{ p: 2, height: '100%' }}>
        <Typography color="text.secondary">选择组件以编辑属性</Typography>
      </Paper>
    );
  }

  const def = getComponentDefinition(block.type);
  if (!def) return null;

  const handlePropChange = (key: string, val: unknown) => {
    onChange({ ...block, props: { ...block.props, [key]: val } });
  };

  return (
    <Paper sx={{ p: 2, height: '100%', overflow: 'auto' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle1">{def.label}</Typography>
        <Box>
          <IconButton size="small" onClick={() => onDuplicate(block.id)} title="复制">
            <ContentCopyIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => onDelete(block.id)} title="删除">
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
        ID: {block.id.slice(0, 8)}...
      </Typography>

      {def.propFields.map((field) => renderField(field, block.props[field.key], handlePropChange))}

      <Divider sx={{ my: 2 }} />
      <Button
        size="small"
        onClick={() => setStyleOpen(!styleOpen)}
        endIcon={styleOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        sx={{ mb: 1 }}
      >
        样式设置
      </Button>
      <Collapse in={styleOpen}>
        <StyleEditor
          style={block.style}
          onChange={(style) => onChange({ ...block, style })}
        />
      </Collapse>
    </Paper>
  );
}
