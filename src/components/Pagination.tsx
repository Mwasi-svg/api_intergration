import React from 'react';

interface PaginationProps {
    currentPage: number;
    onPageChange: (page: number) => void;
    limit: number;
    onLimitChange: (limit: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, onPageChange, limit, onLimitChange }) => {
    // Mock pagination as JsonPlaceholder doesn't give total count easily
    // We'll show a range around the current page
    const pages = [];
    const start = Math.max(1, currentPage - 2);
    const end = start + 4;

    for (let i = start; i <= end; i++) {
        pages.push(i);
    }

    return (
        <div className="flex-between" style={{ marginTop: '40px', padding: '20px 0', borderTop: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Cards per page:</span>
                <select
                    value={limit}
                    onChange={(e) => onLimitChange(Number(e.target.value))}
                    className="input-field"
                    style={{ width: 'auto', padding: '4px 8px' }}
                >
                    <option value={4}>4</option>
                    <option value={8}>8</option>
                    <option value={12}>12</option>
                    <option value={20}>20</option>
                </select>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="btn-secondary"
                    style={{ padding: '6px 12px' }}
                >
                    Previous
                </button>

                {start > 1 && <span style={{ color: 'var(--text-muted)' }}>...</span>}

                {pages.map(p => (
                    <button
                        key={p}
                        onClick={() => onPageChange(p)}
                        className={currentPage === p ? 'btn-primary' : 'btn-secondary'}
                        style={{
                            minWidth: '40px',
                            padding: '6px',
                            backgroundColor: currentPage === p ? 'var(--primary-color)' : 'transparent',
                            color: currentPage === p ? 'white' : 'var(--text-main)',
                            border: currentPage === p ? 'none' : '1px solid var(--secondary-border)'
                        }}
                    >
                        {p}
                    </button>
                ))}

                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    className="btn-secondary"
                    style={{ padding: '6px 12px' }}
                >
                    Next
                </button>
            </div>
        </div>
    );
};

export default Pagination;
