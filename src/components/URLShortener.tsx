import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Chip,
  Divider,
  IconButton,
  Tooltip,
  LinearProgress
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon,
  Launch as LaunchIcon
} from '@mui/icons-material';
import { URLFormData, ShortenedURL } from '../types';
import { urlService } from '../services/urlService';

const URLShortener: React.FC = () => {
  const [forms, setForms] = useState<URLFormData[]>([
    { originalUrl: '', validityMinutes: 30 }
  ]);
  const [shortenedUrls, setShortenedUrls] = useState<ShortenedURL[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const addForm = () => {
    if (forms.length < 5) {
      setForms([...forms, { originalUrl: '', validityMinutes: 30 }]);
    }
  };

  const removeForm = (index: number) => {
    if (forms.length > 1) {
      setForms(forms.filter((_, i) => i !== index));
    }
  };

  const updateForm = (index: number, field: keyof URLFormData, value: any) => {
    const updated = [...forms];
    updated[index] = { ...updated[index], [field]: value };
    setForms(updated);
  };

  const validateForm = (form: URLFormData): string | null => {
    if (!form.originalUrl.trim()) return 'URL is required';
    if (!urlService.validateUrl(form.originalUrl)) return 'Invalid URL format';
    if (form.validityMinutes < 1 || form.validityMinutes > 10080) {
      return 'Validity must be between 1 minute and 1 week';
    }
    return null;
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    try {
      const validForms = forms.filter(form => form.originalUrl.trim());
      
      if (validForms.length === 0) {
        throw new Error('At least one URL is required');
      }

      const results: ShortenedURL[] = [];
      
      for (const form of validForms) {
        const validation = validateForm(form);
        if (validation) throw new Error(validation);
        
        const result = urlService.shortenUrl(form);
        results.push(result);
      }

      setShortenedUrls(results);
      setForms([{ originalUrl: '', validityMinutes: 30 }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/r/${text}`);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'short',
      timeStyle: 'short'
    }).format(date);
  };

  const getTimeRemaining = (expiresAt: Date) => {
    const diff = expiresAt.getTime() - new Date().getTime();
    if (diff <= 0) return 'Expired';
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m remaining`;
    }
    return `${minutes}m remaining`;
  };

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
      <Card elevation={3} sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h4" component="h1" gutterBottom sx={{ 
            background: 'linear-gradient(45deg, #2196F3, #21CBF3)',
            backgroundClip: 'text',
            textFillColor: 'transparent',
            fontWeight: 'bold'
          }}>
            URL Shortener
          </Typography>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Create up to 5 shortened URLs...
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {loading && <LinearProgress sx={{ mb: 2 }} />}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {forms.map((form, index) => (
              <Card key={index} variant="outlined" sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                  <TextField
                    label="Original URL"
                    value={form.originalUrl}
                    onChange={(e) => updateForm(index, 'originalUrl', e.target.value)}
                    fullWidth
                    placeholder="https://example.com"
                    variant="outlined"
                  />
                  
                  <TextField
                    label="Validity (minutes)"
                    type="number"
                    value={form.validityMinutes}
                    onChange={(e) => updateForm(index, 'validityMinutes', parseInt(e.target.value) || 30)}
                    sx={{ minWidth: 150 }}
                    inputProps={{ min: 1, max: 10080 }}
                  />
                  
                  {forms.length > 1 && (
                    <IconButton 
                      onClick={() => removeForm(index)}
                      color="error"
                      sx={{ mt: 1 }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  )}
                </Box>
                
                <TextField
                  label="Custom Shortcode (optional)"
                  value={form.customShortcode || ''}
                  onChange={(e) => updateForm(index, 'customShortcode', e.target.value)}
                  fullWidth
                  sx={{ mt: 2 }}
                  placeholder="my-custom-code"
                  helperText="Leave empty to generate automatically"
                />
              </Card>
            ))}
          </Box>

          <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
            {forms.length < 5 && (
              <Button 
                startIcon={<AddIcon />} 
                onClick={addForm}
                variant="outlined"
              >
                Add URL ({forms.length}/5)
              </Button>
            )}
            
            <Button 
              variant="contained" 
              onClick={handleSubmit}
              disabled={loading || !forms.some(f => f.originalUrl.trim())}
              size="large"
            >
              Shorten URLs
            </Button>
          </Box>
        </CardContent>
      </Card>

      {shortenedUrls.length > 0 && (
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              Shortened URLs
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {shortenedUrls.map((url) => (
                <Card key={url.id} variant="outlined" sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Original: {url.originalUrl}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                        <Typography variant="h6" color="primary">
                          /{url.shortCode}
                        </Typography>
                        
                        <Tooltip title="Copy short URL">
                          <IconButton 
                            size="small" 
                            onClick={() => copyToClipboard(url.shortCode)}
                          >
                            <CopyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        
                        <Tooltip title="Open original URL">
                          <IconButton 
                            size="small" 
                            component="a"
                            href={url.originalUrl}
                            target="_blank"
                          >
                            <LaunchIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                    
                    <Chip 
                      label={getTimeRemaining(url.expiresAt)}
                      color={new Date() > url.expiresAt ? 'error' : 'success'}
                      size="small"
                    />
                  </Box>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2">
                      Created: {formatDate(url.createdAt)}
                    </Typography>
                    <Typography variant="body2">
                      Expires: {formatDate(url.expiresAt)}
                    </Typography>
                    <Chip label={`${url.clickCount} clicks`} variant="outlined" size="small" />
                  </Box>
                </Card>
              ))}
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default URLShortener;