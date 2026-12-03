import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import { Layout } from './components/Layout'
import { ContentProvider } from './lib/content'
import Home from './pages/Home'
import Test from './pages/Test'
import Result from './pages/Result'
import Unlock from './pages/Unlock'
import Types from './pages/Types'
import TypeDetail from './pages/TypeDetail'
import Theory from './pages/Theory'
import Kids, { KidResult } from './pages/Kids'
import MyResults from './pages/MyResults'
import NotFound from './pages/NotFound'
import MiniTest from './pages/MiniTest'
import Guide from './pages/Guide'

const Admin = lazy(() => import('./admin/Admin'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ContentProvider>
    <BrowserRouter>
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<div className="p-10 text-center">লোড হচ্ছে…</div>}>
              <Admin />
            </Suspense>
          }
        />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="test" element={<Test />} />
          <Route path="result/:id" element={<Result />} />
          <Route path="result/:id/test/:testId" element={<MiniTest />} />
          <Route path="result/:id/guide" element={<Guide />} />
          <Route path="unlock/:id" element={<Unlock />} />
          <Route path="types" element={<Types />} />
          <Route path="types/:code" element={<TypeDetail />} />
          <Route path="theory" element={<Theory />} />
          <Route path="kids" element={<Kids />} />
          <Route path="kids/:code" element={<KidResult />} />
          <Route path="me" element={<MyResults />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </ContentProvider>
  </StrictMode>,
)
