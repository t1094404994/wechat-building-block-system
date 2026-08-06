import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

interface VersionHistoryDialogProps {
  pageId: string;
  open: boolean;
  onClose: () => void;
  onRestored: () => void;
}

export function VersionHistoryDialog({ pageId, open, onClose, onRestored }: VersionHistoryDialogProps) {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['page-versions', pageId],
    queryFn: () => api.getPageVersions(pageId),
    enabled: open,
  });

  const restoreMutation = useMutation({
    mutationFn: (versionId: string) => api.restorePageVersion(pageId, versionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['page', pageId] });
      onRestored();
      onClose();
    },
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>版本历史</DialogTitle>
      <DialogContent>
        {isLoading ? (
          <Typography>加载中...</Typography>
        ) : (
          <List dense>
            {data?.versions.map((v) => (
              <ListItemButton
                key={v.id}
                onClick={() => restoreMutation.mutate(v.id)}
                disabled={restoreMutation.isPending}
              >
                <ListItemText
                  primary={`版本 ${v.version}`}
                  secondary={`${new Date(v.createdAt).toLocaleString()} · ${v.user?.email || '未知'}`}
                />
              </ListItemButton>
            ))}
            {!data?.versions.length && (
              <Typography color="text.secondary">暂无历史版本</Typography>
            )}
          </List>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>关闭</Button>
      </DialogActions>
    </Dialog>
  );
}
