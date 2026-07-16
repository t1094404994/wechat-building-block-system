import {
  Box,
  IconButton,
  Paper,
  TextField,
  FormControlLabel,
  Switch,
  MenuItem,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import type { BlockNode, ComponentDefinition } from '@repo/shared';
import { getComponentDefinition } from '@repo/shared';

interface PropertyPanelProps {
  block: BlockNode | null;
  onChange: (block: BlockNode) => void;
  onDelete: (id: string) => void;
}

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
        <TextField
          key={field.key}
          fullWidth
          size="small"
          label={field.label}
          value={(value as string) ?? ''}
          onChange={(e) => onChange(field.key, e.target.value)}
          margin="dense"
        />
      );
    default:
      return null;
  }
}

export function PropertyPanel({ block, onChange, onDelete }: PropertyPanelProps) {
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
        <IconButton size="small" color="error" onClick={() => onDelete(block.id)}>
          <DeleteIcon />
        </IconButton>
      </Box>
      <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
        ID: {block.id.slice(0, 8)}...
      </Typography>
      {def.propFields.map((field) => renderField(field, block.props[field.key], handlePropChange))}
    </Paper>
  );
}
