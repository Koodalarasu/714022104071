import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Collapse,
  Alert,
  Grid
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon,
  Mouse as MouseIcon
} from '@mui/icons-material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { ShortenedURL, ClickData } from '../types';
import { urlService } from '../services/urlService';

const Statistics: React.FC = () => {
  const [urls, setUrls] = useState<ShortenedURL[]>([]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  useEffect(() => {
    const loadData = () => {
      setUrls(urlService.getAllUrls());
    };
    
    loadData();
    const interval = setInterval(loadData, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const toggleExpanded = (urlId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(urlId)) {
      newExpanded.delete(urlId);
    } else {
      newExpanded.add(urlId);
    }
    setExpandedRows(newExpanded);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'short',
      timeStyle: 'medium'
    }).format(date);
  };

  const getStatusColor = (url: ShortenedURL) => {
    return new Date() > url.expiresAt ? 'error' : 'success';
  };

  const getStatusText = (url: ShortenedURL) => {
    return new Date() > url.expiresAt ? 'Expired' : 'Active';
  };

  const getTotalClicks = () => {
    return urls.reduce((sum, url) => sum + url.clickCount, 0);
  };

  const getActiveUrls = () => {
    return urls.filter(url => new Date() <= url.expiresAt).length;
  };

  const clickColumns: GridColDef[] = [
    {
      field: 'timestamp',
      headerName: 'Timestamp',
      width: 180,
      valueFormatter: (value) => formatDate(new Date(value))
    },
    {
      field: 'source',
      headerName: 'Source',
      width: 150,
    },
    {
      field: 'location',
      headerName: 'Location',
      width: 120,
    },
    {
      field: 'userAgent',
      headerName: 'User Agent',
      width: 300,
      renderCell: (params) => (
        <Typography variant="body2" noWrap title={params.value}>
          {params.value}
        </Typography>
      )
    }
  ];

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{
        background: 'linear-gradient(45deg, #2196F3, #21CBF3)',
        backgroundClip: 'text',
        textFillColor: 'transparent',
        fontWeight: 'bold',
        mb: 3
      }}>
        URL Statistics
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <TrendingUpIcon sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" fontWeight="bold">
                {urls.length}
              </Typography>
              <Typography variant="body2">
                Total URLs
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <MouseIcon sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" fontWeight="bold">
                {getTotalClicks()}
              </Typography>
              <Typography variant="body2">
                Total Clicks
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <ScheduleIcon sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" fontWeight="bold">
                {getActiveUrls()}
              </Typography>
              <Typography variant="body2">
                Active URLs
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {urls.length === 0 ? (
        <Alert severity="info">
          No shortened URLs found. Create your first URL to see statistics.
        </Alert>
      ) : (
        <Card elevation={3}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              URL Details
            </Typography>
            
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Short Code</TableCell>
                    <TableCell>Original URL</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Clicks</TableCell>
                    <TableCell>Created</TableCell>
                    <TableCell>Expires</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {urls.map((url) => (
                    <React.Fragment key={url.id}>
                      <TableRow hover>
                        <TableCell>
                          <Typography variant="body2" fontFamily="monospace" color="primary">
                            /r/{url.shortCode}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 200 }} title={url.originalUrl}>
                            {url.originalUrl}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={getStatusText(url)} 
                            color={getStatusColor(url)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip label={url.clickCount} variant="outlined" size="small" />
                            {url.clicks.length > 0 && (
                              <IconButton
                                size="small"
                                onClick={() => toggleExpanded(url.id)}
                              >
                                {expandedRows.has(url.id) ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                              </IconButton>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {formatDate(url.createdAt)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {formatDate(url.expiresAt)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <IconButton 
                            size="small"
                            onClick={() => copyToClipboard(url.shortCode)}
                            title="Copy short URL"
                          >
                            <CopyIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                      
                      {url.clicks.length > 0 && (
                        <TableRow>
                          <TableCell colSpan={7} sx={{ p: 0 }}>
                            <Collapse in={expandedRows.has(url.id)} timeout="auto" unmountOnExit>
                              <Box sx={{ p: 3, backgroundColor: 'grey.50' }}>
                                <Typography variant="h6" gutterBottom>
                                  Click Details for /r/{url.shortCode}
                                </Typography>
                                
                                <div style={{ height: 300, width: '100%' }}>
                                  <DataGrid
                                    rows={url.clicks}
                                    columns={clickColumns}
                                    pageSize={5}
                                    rowsPerPageOptions={[5]}
                                    disableSelectionOnClick
                                    density="compact"
                                  />
                                </div>
                              </Box>
                            </Collapse>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default Statistics;