import { Link } from 'react-router-dom';
import { StatusBadge } from './shared';
import { formatDay } from '../utils';

/** "Recently Updated Bills" table used on the member and admin dashboards */
export default function RecentBillsTable({ bills, basePath }) {
    return (
        <div className="table-wrap">
            <table>
                <thead><tr><th>Bill No.</th><th>Title</th><th>Sponsor</th><th>Status</th><th>Last Updated</th><th></th></tr></thead>
                <tbody>
                    {bills.map((b) => (
                        <tr key={b.id}>
                            <td>{b.bill_number}</td>
                            <td>{b.title}</td>
                            <td>{b.sponsor_name ?? 'Unknown'}</td>
                            <td><StatusBadge status={b.status} /></td>
                            <td>{formatDay(b.updated_at)}</td>
                            <td><Link to={`${basePath}/bill/${b.id}`}>View</Link></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
