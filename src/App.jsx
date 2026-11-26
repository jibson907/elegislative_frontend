import { Navigate, Route, Routes } from 'react-router-dom';
import Layout, { RequireRole } from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Logout from './pages/Logout';
import PublicIndex from './pages/public/PublicIndex';
import PublicBill from './pages/public/PublicBill';
import MemberDashboard from './pages/member/MemberDashboard';
import MemberBills from './pages/member/MemberBills';
import MemberBillView from './pages/member/MemberBillView';
import CreateBill from './pages/member/CreateBill';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageBills from './pages/admin/ManageBills';
import AdminBillView from './pages/admin/AdminBillView';
import ManageMembers from './pages/admin/ManageMembers';
import MemberForm from './pages/admin/MemberForm';
import AdminComments from './pages/admin/AdminComments';

const member = (el) => <RequireRole role="member">{el}</RequireRole>;
const admin = (el) => <RequireRole role="admin">{el}</RequireRole>;

export default function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/logout" element={<Logout />} />

                <Route path="/public" element={<PublicIndex />} />
                <Route path="/public/bill/:id" element={<PublicBill />} />

                <Route path="/member" element={<Navigate to="/member/dashboard" replace />} />
                <Route path="/member/dashboard" element={member(<MemberDashboard />)} />
                <Route path="/member/bills" element={member(<MemberBills />)} />
                <Route path="/member/bill/:id" element={member(<MemberBillView />)} />
                <Route path="/member/create-bill" element={member(<CreateBill />)} />

                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/dashboard" element={admin(<AdminDashboard />)} />
                <Route path="/admin/bills" element={admin(<ManageBills />)} />
                <Route path="/admin/bill/:id" element={admin(<AdminBillView />)} />
                <Route path="/admin/members" element={admin(<ManageMembers />)} />
                <Route path="/admin/members/add" element={admin(<MemberForm key="add" />)} />
                <Route path="/admin/members/:id/edit" element={admin(<MemberForm key="edit" />)} />
                <Route path="/admin/comments" element={admin(<AdminComments />)} />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
        </Routes>
    );
}
