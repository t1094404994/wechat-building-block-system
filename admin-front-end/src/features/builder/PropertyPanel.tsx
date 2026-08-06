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
  Menu,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import AddIcon from '@mui/icons-material/Add';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import ImageIcon from '@mui/icons-material/Image';
import ViewCarouselIcon from '@mui/icons-material/ViewCarousel';
import SmartButtonIcon from '@mui/icons-material/SmartButton';
import GridViewIcon from '@mui/icons-material/GridView';
import HeightIcon from '@mui/icons-material/Height';
import CropSquareIcon from '@mui/icons-material/CropSquare';
import SwipeIcon from '@mui/icons-material/Swipe';
import ListIcon from '@mui/icons-material/List';
import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type {
  BlockNode,
  BlockStyle,
  ComponentDefinition,
  ComponentType,
  GridProps,
  ListItem,
  NavigationAction,
  SwiperSlide,
} from '@repo/shared';
import {
  getComponentDefinition,
  componentRegistry,
  BLOCK_STYLE_FIELD_KEYS,
  DEFAULT_NAVIGATION_ACTION,
  type BlockStyleFieldKey,
} from '@repo/shared';
import { AssetPicker } from '../assets/AssetPicker';

interface PropertyPanelProps {
  block: BlockNode | null;
  onChange: (block: BlockNode) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onAddChild?: (parentId: string, type: ComponentType, column?: number) => void;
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

const ICON_MAP: Record<string, React.ReactNode> = {
  TextFields: <TextFieldsIcon fontSize="small" />,
  Image: <ImageIcon fontSize="small" />,
  ViewCarousel: <ViewCarouselIcon fontSize="small" />,
  SmartButton: <SmartButtonIcon fontSize="small" />,
  GridView: <GridViewIcon fontSize="small" />,
  Height: <HeightIcon fontSize="small" />,
  CropSquare: <CropSquareIcon fontSize="small" />,
  Swipe: <SwipeIcon fontSize="small" />,
  List: <ListIcon fontSize="small" />,
};

function ActionEditor({
  label,
  value,
  onChange,
}: {
  label: string;
  value: NavigationAction | undefined;
  onChange: (action: NavigationAction) => void;
}) {
  const action = value ?? DEFAULT_NAVIGATION_ACTION;
  return (
    <Box sx={{ mb: 1 }}>
      <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
        {label}
      </Typography>
      <TextField
        fullWidth
        size="small"
        select
        label="动作类型"
        value={action.type}
        onChange={(e) => {
          const type = e.target.value as NavigationAction['type'];
          if (type === 'none') onChange({ type: 'none' });
          else if (type === 'page') onChange({ type: 'page', slug: action.type === 'page' ? action.slug : 'home' });
          else if (type === 'url') onChange({ type: 'url', url: action.type === 'url' ? action.url : 'https://' });
          else onChange({ type: 'phone', phone: action.type === 'phone' ? action.phone : '' });
        }}
        margin="dense"
      >
        <MenuItem value="none">无</MenuItem>
        <MenuItem value="page">跳转页面</MenuItem>
        <MenuItem value="url">打开链接</MenuItem>
        <MenuItem value="phone">拨打电话</MenuItem>
      </TextField>
      {action.type === 'page' && (
        <TextField
          fullWidth
          size="small"
          label="页面 Slug"
          value={action.slug}
          onChange={(e) => onChange({ type: 'page', slug: e.target.value })}
          margin="dense"
        />
      )}
      {action.type === 'url' && (
        <TextField
          fullWidth
          size="small"
          label="链接地址"
          value={action.url}
          onChange={(e) => onChange({ type: 'url', url: e.target.value })}
          margin="dense"
        />
      )}
      {action.type === 'phone' && (
        <TextField
          fullWidth
          size="small"
          label="电话号码"
          value={action.phone}
          onChange={(e) => onChange({ type: 'phone', phone: e.target.value })}
          margin="dense"
        />
      )}
    </Box>
  );
}

function SlidesEditor({
  value,
  onChange,
}: {
  value: SwiperSlide[];
  onChange: (slides: SwiperSlide[]) => void;
}) {
  const slides = Array.isArray(value) ? value : [];

  const updateSlide = (index: number, patch: Partial<SwiperSlide>) => {
    const next = slides.map((s, i) => (i === index ? { ...s, ...patch } : s));
    onChange(next);
  };

  const addSlide = () => {
    onChange([
      ...slides,
      {
        id: uuidv4(),
        image: 'https://via.placeholder.com/750x300/1677ff/ffffff?text=Slide',
        title: `轮播 ${slides.length + 1}`,
      },
    ]);
  };

  const removeSlide = (index: number) => {
    onChange(slides.filter((_, i) => i !== index));
  };

  return (
    <Box sx={{ mb: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle2">轮播项 ({slides.length})</Typography>
        <Button size="small" startIcon={<AddIcon />} onClick={addSlide}>
          添加
        </Button>
      </Box>
      {slides.map((slide, index) => (
        <Paper key={slide.id} variant="outlined" sx={{ p: 1.5, mb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
            <Typography variant="caption">第 {index + 1} 项</Typography>
            <IconButton size="small" color="error" onClick={() => removeSlide(index)} disabled={slides.length <= 1}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
          <TextField
            fullWidth
            size="small"
            label="图片 URL"
            value={slide.image}
            onChange={(e) => updateSlide(index, { image: e.target.value })}
            margin="dense"
          />
          <AssetPicker onSelect={(url) => updateSlide(index, { image: url })} label="从素材库选择" />
          <TextField
            fullWidth
            size="small"
            label="标题"
            value={slide.title || ''}
            onChange={(e) => updateSlide(index, { title: e.target.value })}
            margin="dense"
          />
        </Paper>
      ))}
    </Box>
  );
}

function ListItemsEditor({
  value,
  onChange,
}: {
  value: ListItem[];
  onChange: (items: ListItem[]) => void;
}) {
  const items = Array.isArray(value) ? value : [];

  const updateItem = (index: number, patch: Partial<ListItem>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    onChange([
      ...items,
      { id: uuidv4(), title: `列表项 ${items.length + 1}`, description: '' },
    ]);
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <Box sx={{ mb: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle2">列表项 ({items.length})</Typography>
        <Button size="small" startIcon={<AddIcon />} onClick={addItem}>
          添加
        </Button>
      </Box>
      {items.map((item, index) => (
        <Paper key={item.id} variant="outlined" sx={{ p: 1.5, mb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
            <Typography variant="caption">第 {index + 1} 项</Typography>
            <IconButton size="small" color="error" onClick={() => removeItem(index)} disabled={items.length <= 1}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
          <TextField
            fullWidth
            size="small"
            label="标题"
            value={item.title}
            onChange={(e) => updateItem(index, { title: e.target.value })}
            margin="dense"
          />
          <TextField
            fullWidth
            size="small"
            label="描述"
            value={item.description || ''}
            onChange={(e) => updateItem(index, { description: e.target.value })}
            margin="dense"
          />
          <TextField
            fullWidth
            size="small"
            label="图片 URL"
            value={item.image || ''}
            onChange={(e) => updateItem(index, { image: e.target.value })}
            margin="dense"
          />
          <AssetPicker onSelect={(url) => updateItem(index, { image: url })} label="从素材库选择" />
        </Paper>
      ))}
    </Box>
  );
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
    case 'action':
      return (
        <ActionEditor
          key={field.key}
          label={field.label}
          value={value as NavigationAction | undefined}
          onChange={(action) => onChange(field.key, action)}
        />
      );
    case 'slides':
      return (
        <SlidesEditor
          key={field.key}
          value={(value as SwiperSlide[]) || []}
          onChange={(slides) => onChange(field.key, slides)}
        />
      );
    case 'listItems':
      return (
        <ListItemsEditor
          key={field.key}
          value={(value as ListItem[]) || []}
          onChange={(items) => onChange(field.key, items)}
        />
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

function AddChildSection({
  block,
  onAddChild,
}: {
  block: BlockNode;
  onAddChild: (parentId: string, type: ComponentType, column?: number) => void;
}) {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const [column, setColumn] = useState(0);
  const isGrid = block.type === 'Grid';
  const columns = isGrid ? Math.max(1, (block.props as GridProps).columns || 2) : 1;
  const addable = componentRegistry;

  return (
    <Box sx={{ mb: 2 }}>
      <Divider sx={{ my: 1.5 }} />
      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        添加子组件
      </Typography>
      {isGrid && (
        <TextField
          fullWidth
          size="small"
          select
          label="放入列"
          value={column}
          onChange={(e) => setColumn(Number(e.target.value))}
          margin="dense"
          sx={{ mb: 1 }}
        >
          {Array.from({ length: columns }, (_, i) => (
            <MenuItem key={i} value={i}>
              第 {i + 1} 列
            </MenuItem>
          ))}
        </TextField>
      )}
      <Button
        fullWidth
        variant="outlined"
        size="small"
        startIcon={<AddIcon />}
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        选择组件添加
      </Button>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {addable.map((def) => (
          <MenuItem
            key={def.type}
            onClick={() => {
              onAddChild(block.id, def.type, isGrid ? column : undefined);
              setAnchor(null);
            }}
          >
            <ListItemIcon>{ICON_MAP[def.icon] || <TextFieldsIcon fontSize="small" />}</ListItemIcon>
            <ListItemText primary={def.label} />
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
}

export function PropertyPanel({
  block,
  onChange,
  onDelete,
  onDuplicate,
  onAddChild,
}: PropertyPanelProps) {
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

      {def.allowChildren && onAddChild && (
        <AddChildSection block={block} onAddChild={onAddChild} />
      )}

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
