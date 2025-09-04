import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Typography, CircularProgress, Alert, Card, CardContent } from '@mui/material';
import { Launch as LaunchIcon } from '@mui/icons-material';
import { urlService } from '../services/urlService';

const RedirectHandler: React.FC = () => {
  const { shortCode } = useParams<{ shortCode: string }>();
  const [status, setStatus] = useState<'loading' | 'redirecting' | 'error' | 'expired'>('loading');
  const [originalUrl, setOriginalUrl] = useState<string>('');

  useEffect(() => {
    if (!shortCode) {
      setStatus('error');
      return;
    }

    const url = urlService.getUrlByShortCode(shortCode);
    
    if (!url) {
      setStatus('expired');
      return;
    }

    setOriginalUrl(url.originalUrl);
    setStatus('redirecting');
    
    // Record the click
    urlService.recordClick(shortCode, document.referrer || 'direct');
    
    // Only redirect if this is actually a short URL access, not internal navigation
    if (window.location.pathname.startsWith('/') && window.location.pathname !== '/') {
      setTimeout(() => {
        window.location.href = url.originalUrl;
      }, 1500);
    }
  }, [shortCode]);

  const getContent = () => {
    switch (status) {
      case 'loading':
        return (
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress size={60} sx={{ mb: 2 }} />
            <Typography variant="h6">
              Processing your request...
            </Typography>
          </Box>
        );

      case 'redirecting':
        return (
          <Box sx={{ textAlign: 'center' }}>
            <LaunchIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Redirecting...
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
              You will be redirected to:
            </Typography>
            <Typography variant="body2" sx={{ 
              wordBreak: 'break-all',
              backgroundColor: 'grey.100',
              p: 2,
              borderRadius: 1,
              fontFamily: 'monospace'
            }}>
              {originalUrl}
            </Typography>
          </Box>
        );

      case 'expired':
        return (
          <Alert severity="warning" sx={{ mb: 2 }}>
            <Typography variant="h6" gutterBottom>
              Link Expired or Not Found
            </Typography>
            <Typography variant="body2">
              The short URL "/{shortCode}" has either expired or doesn't exist.
            </Typography>
          </Alert>
        );

      case 'error':
        return (
          <Alert severity="error">
            <Typography variant="h6" gutterBottom>
              Invalid Request
            </Typography>
            <Typography variant="body2">
              No short code provided in the URL.
            </Typography>
          </Alert>
        );
    }
  };

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      p: 3,
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <Card elevation={8} sx={{ maxWidth: 600, width: '100%' }}>
        <CardContent sx={{ p: 4 }}>
          {getContent()}
        </CardContent>
      </Card>
    </Box>
  );
};

export default RedirectHandler;