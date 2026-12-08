import { Suspense, lazy } from 'react'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import { PageLoading } from '../components/Skeleton'
import { NotFoundPage } from '../features/not-found/NotFoundPage'
import { HomePage } from '../features/public-board/HomePage'
import { StationDetailPage } from '../features/public-board/StationDetailPage'
import { AppLayout } from './AppLayout'

const StaffPage = lazy(() =>
  import('../features/staff/StaffPage').then((module) => ({
    default: module.StaffPage,
  })),
)

const AdminPage = lazy(() =>
  import('../features/admin/AdminPage').then((module) => ({
    default: module.AdminPage,
  })),
)

const router = createBrowserRouter([
  {
    path: '/petugas',
    element: (
      <Suspense fallback={<PageLoading label="Memuat konsol petugas…" />}>
        <StaffPage />
      </Suspense>
    ),
  },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'spbu/:id', element: <StationDetailPage /> },
      {
        path: 'admin',
        element: (
          <Suspense fallback={<PageLoading label="Memuat panel admin…" />}>
            <AdminPage />
          </Suspense>
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
