import React, { useState } from 'react';
import api from '../../services/api';
import { FileText, Download } from 'lucide-react';

const Reports = () => {
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [loading, setLoading] = useState(false);
    const [reportData, setReportData] = useState(null);

    const handleGenerate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.get(`/reports/monthly?month=${month}&year=${year}`);
            setReportData(res.data);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to generate report');
        } finally {
            setLoading(false);
        }
    };

    const downloadPDF = () => {
        window.location.href = `http://localhost:5000/api/reports/monthly/pdf?month=${month}&year=${year}&token=${localStorage.getItem('token')}`;
        // Using a direct link because downloading files via axios requires setting responseType: blob, but this is simpler for window location if auth block is handled, wait, JWT in header is tricky with window.location, but for simplistic implementation we assume auth is handled or we use fetch.
    };

    const handleDownloadPDF = async () => {
        try {
            const res = await api.get(`/reports/monthly/pdf?month=${month}&year=${year}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Library_Report_${month}_${year}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            alert('Failed to download PDF');
        }
    };

    const handleDownloadExcel = async () => {
        try {
            const res = await api.get(`/reports/monthly/excel?month=${month}&year=${year}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Library_Report_${month}_${year}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            alert('Failed to download Excel');
        }
    };

    return (
        <div>
            <h1 style={{ color: 'var(--primary-color)', marginBottom: '30px' }}>Library Reports</h1>

            <div className="glass-panel" style={{ padding: '30px', marginBottom: '30px' }}>
                <h2 style={{ fontSize: '1.2rem', marginBottom: '20px', color: 'var(--primary-color)' }}>Generate Monthly Report</h2>

                <form onSubmit={handleGenerate} style={{ display: 'flex', gap: '20px', alignItems: 'flex-end' }}>
                    <div className="input-group" style={{ margin: 0, flex: 1 }}>
                        <label className="input-label">Month</label>
                        <select className="input-field" value={month} onChange={(e) => setMonth(e.target.value)}>
                            {[...Array(12)].map((_, i) => (
                                <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('en-US', { month: 'long' })}</option>
                            ))}
                        </select>
                    </div>
                    <div className="input-group" style={{ margin: 0, flex: 1 }}>
                        <label className="input-label">Year</label>
                        <input
                            type="number"
                            className="input-field"
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ padding: '12px 30px' }} disabled={loading}>
                        {loading ? 'Generating...' : 'Generate Preview'}
                    </button>
                </form>
            </div>

            {reportData && (
                <div className="glass-panel" style={{ padding: '30px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h2 style={{ color: 'var(--primary-color)' }}>Report Summary: {month}/{year}</h2>
                        <div style={{ display: 'flex', gap: '15px' }}>
                            <button className="btn btn-outline" onClick={handleDownloadPDF}>
                                <Download size={18} /> Download PDF
                            </button>
                            <button className="btn btn-success" onClick={handleDownloadExcel}>
                                <Download size={18} /> Download Excel
                            </button>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '15px', marginBottom: '30px' }}>
                        <div style={{ padding: '15px', backgroundColor: 'var(--background-color)', borderRadius: '8px', textAlign: 'center' }}>
                            <div style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Total Borrowed</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{reportData.summary.totalBorrowed}</div>
                        </div>
                        <div style={{ padding: '15px', backgroundColor: 'var(--background-color)', borderRadius: '8px', textAlign: 'center' }}>
                            <div style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Total Returned</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{reportData.summary.totalReturned}</div>
                        </div>
                        <div style={{ padding: '15px', backgroundColor: 'var(--background-color)', borderRadius: '8px', textAlign: 'center' }}>
                            <div style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Currently Lent</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{reportData.summary.currentlyLent}</div>
                        </div>
                        <div style={{ padding: '15px', backgroundColor: 'var(--background-color)', borderRadius: '8px', textAlign: 'center' }}>
                            <div style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Overdue Books</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--danger)' }}>{reportData.summary.overdueBooks}</div>
                        </div>
                        <div style={{ padding: '15px', backgroundColor: 'var(--background-color)', borderRadius: '8px', textAlign: 'center' }}>
                            <div style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Fine Collected</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--success)' }}>₹{reportData.summary.totalFine}</div>
                        </div>
                    </div>

                    <h3 style={{ marginBottom: '15px', color: 'var(--text-dark)' }}>Borrowing Records Preview (Showing up to 20)</h3>
                    <div className="table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Book</th>
                                    <th>Student</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th>Fine</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reportData.borrowings.slice(0, 20).map((r, i) => (
                                    <tr key={i}>
                                        <td>{r.bookName}</td>
                                        <td>{r.studentName} ({r.registerNumber})</td>
                                        <td>{new Date(r.givenDate).toLocaleDateString()}</td>
                                        <td><span className={`badge ${r.status === 'RETURNED' ? 'badge-success' : 'badge-primary'}`}>{r.status}</span></td>
                                        <td>₹{r.fine}</td>
                                    </tr>
                                ))}
                                {reportData.borrowings.length === 0 && (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: 'center' }}>No borrowings in this period.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Reports;
