import React from 'react';
import { redirect } from 'next/navigation';

// Route /route-optimisation redirects to root which hosts the same content
export default function RouteOptimisationRedirectPage() {
  redirect('/');
}