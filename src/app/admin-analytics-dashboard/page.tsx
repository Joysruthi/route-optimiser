import React from 'react';
import AppLayout from '@/components/AppLayout';
import AnalyticsDashboardContent from './components/AnalyticsDashboardContent';

export default function AdminAnalyticsDashboardPage() {
  return (
    <AppLayout requireAdmin>
      <AnalyticsDashboardContent />
    </AppLayout>
  );
}