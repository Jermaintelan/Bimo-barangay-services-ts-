<?php
global $conn, $userId;
$initialRef = isset($_GET['ref']) ? htmlspecialchars($_GET['ref']) : '';
?>
<style>
    .track-container {
        display: flex;
        flex-direction: column;
        gap: 25px;
    }

    .track-search-card {
        background: #ffffff;
        border: 1px solid #e1e4e8;
        border-radius: 10px;
        padding: 25px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.04);
    }

    .track-input-group {
        display: flex;
        gap: 10px;
        margin-top: 10px;
    }

    .track-input-group input {
        flex: 1;
        padding: 12px 16px;
        border: 2px solid #d0d7de;
        border-radius: 6px;
        font-size: 1rem;
        font-family: inherit;
        text-transform: uppercase;
    }

    .track-input-group input:focus {
        outline: none;
        border-color: var(--primary-orange, #555555);
        box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.12);
    }

    .btn-track-search {
        background: var(--primary-orange, #555555);
        color: white;
        border: none;
        padding: 12px 24px;
        font-size: 1rem;
        font-weight: 700;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s ease;
        white-space: nowrap;
    }

    .btn-track-search:hover {
        background: var(--dark-orange, #424242);
        transform: translateY(-2px);
    }

    .track-result-card {
        background: #ffffff;
        border: 1.5px solid #eeeeee;
        border-radius: 10px;
        padding: 25px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
    }

    .status-badge-lg {
        display: inline-block;
        font-weight: 700;
        font-size: 0.95rem;
        padding: 6px 16px;
        border-radius: 20px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .status-pending { background: #fff3cd; color: #856404; border: 1px solid #ffeeba; }
    .status-processing { background: #cce5ff; color: #004085; border: 1px solid #b8daff; }
    .status-ready { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
    .status-completed { background: #d1ecf1; color: #0c5460; border: 1px solid #bee5eb; }
    .status-picked-up { background: #d1ecf1; color: #0c5460; border: 1px solid #bee5eb; }
    .status-rejected { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }

    .result-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 15px;
        margin-top: 20px;
        padding: 15px;
        background: #fafbfc;
        border-radius: 8px;
        border: 1px solid #ebebeb;
    }

    .result-item strong {
        display: block;
        color: #777;
        font-size: 0.8rem;
        text-transform: uppercase;
        margin-bottom: 2px;
    }

    .result-item span {
        font-size: 1rem;
        font-weight: 600;
        color: #222;
    }

    .my-requests-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 15px;
        font-size: 0.9rem;
    }

    .my-requests-table th,
    .my-requests-table td {
        padding: 10px 12px;
        text-align: left;
        border-bottom: 1px solid #eee;
    }

    .my-requests-table th {
        background: #f8f9fa;
        color: #555;
        font-weight: 600;
    }

    @media (max-width: 600px) {
        .track-search-card,
        .track-result-card {
            padding: 16px;
        }

        .track-input-group {
            flex-direction: column;
        }

        .btn-track-search {
            width: 100%;
        }

        .result-grid {
            grid-template-columns: 1fr;
            gap: 12px;
        }
    }
</style>

<div class="track-container">
    <div class="track-search-card">
        <h3 style="color: var(--primary-orange, #555555); margin-bottom: 6px;">🔍 Track Document Request Status</h3>
        <p style="color: #666; font-size: 0.92rem;">Enter the Reference Number provided when you submitted your document request (e.g. <code>REQ-2026-XXXXX</code>).</p>
        
        <form id="trackingForm">
            <div class="track-input-group">
                <input type="text" id="trackIdInput" name="request_id" value="<?php echo $initialRef; ?>" required placeholder="Enter Tracking ID (e.g. REQ-2026-00001)">
                <button type="submit" class="btn-track-search" id="btnTrack">Check Status</button>
            </div>
        </form>
    </div>

    <!-- Tracking Result Display Area -->
    <div id="trackingResult"></div>

    <!-- User's Recent Requests -->
    <div class="track-search-card" id="myRequestsCard" style="display: none;">
        <h4 style="color: #333; margin-bottom: 10px; font-size: 1.1rem;">📋 Your Recent Requests</h4>
        <div id="myRequestsList" style="overflow-x: auto;"></div>
    </div>
</div>

<script>
function fetchTracking(refId) {
    if (!refId) return;

    const resultDiv = document.getElementById('trackingResult');
    resultDiv.innerHTML = '<div style="text-align: center; padding: 25px; color: #666;">Searching database records... ⏳</div>';

    const formData = new FormData();
    formData.append('action', 'track_request');
    formData.append('request_id', refId);

    fetch('handle-service.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            const req = data.request;
            let statusClass = 'status-pending';
            if (req.raw_status === 'processing') statusClass = 'status-processing';
            if (req.raw_status === 'ready_for_pickup') statusClass = 'status-ready';
            if (req.raw_status === 'completed') statusClass = 'status-completed';
            if (req.raw_status === 'picked_up') statusClass = 'status-picked-up';
            if (req.raw_status === 'rejected') statusClass = 'status-rejected';

            resultDiv.innerHTML = `
                <div class="track-result-card">
                    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee; padding-bottom: 12px; flex-wrap: wrap; gap: 10px;">
                        <div>
                            <span style="font-size: 0.8rem; color: #888; text-transform: uppercase;">Tracking Number</span>
                            <h3 style="color: #1a1a1a; margin: 0; font-size: 1.3rem;">${req.reference_no}</h3>
                        </div>
                        <span class="status-badge-lg ${statusClass}">${req.status}</span>
                    </div>

                    <div class="result-grid">
                        <div class="result-item">
                            <strong>Requested Document</strong>
                            <span>📄 ${req.doc_type}</span>
                        </div>
                        <div class="result-item">
                            <strong>Resident Applicant</strong>
                            <span>👤 ${req.applicant_name}</span>
                        </div>
                        <div class="result-item">
                            <strong>Purpose</strong>
                            <span>${req.purpose}</span>
                        </div>
                        <div class="result-item">
                            <strong>Estimated Fee</strong>
                            <span>₱${req.fee_amount} (${req.payment_status})</span>
                        </div>
                        <div class="result-item">
                            <strong>Date Filed</strong>
                            <span>${req.created_at}</span>
                        </div>
                        <div class="result-item">
                            <strong>Target Pickup Date</strong>
                            <span style="color: var(--primary-orange, #555555);">${req.pickup_date}</span>
                        </div>
                    </div>

                    <div style="margin-top: 15px; padding: 12px 16px; background: #f5f5f5; border-left: 4px solid var(--primary-orange, #555555); border-radius: 6px; font-size: 0.9rem; color: #555555;">
                        <strong>Barangay Staff Note / Instructions:</strong><br>
                        ${req.admin_remarks}
                    </div>
                    ${req.pickup_qr_token ? `<div style="margin-top:18px; padding:18px; text-align:center; background:#f7fafc; border:2px dashed #38a169; border-radius:10px;"><strong style="display:block; color:#276749; margin-bottom:10px;">Pickup Validation QR Code</strong><img src="https://quickchart.io/qr?size=240&margin=2&text=${encodeURIComponent('SMART-BARANGAY|PICKUP|' + req.reference_no + '|' + req.pickup_qr_token)}" alt="Pickup QR Code" width="240" height="240" style="max-width:100%;"><p style="margin:10px 0 0; color:#4a5568; font-size:0.85rem;">Show this QR code to staff when collecting your document.</p></div>` : ''}
                </div>
            `;
        } else {
            resultDiv.innerHTML = `
                <div style="padding: 16px; border-radius: 8px; background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; text-align: center;">
                    ${data.message}
                </div>
            `;
        }
    })
    .catch(error => {
        console.error('Error tracking request:', error);
        resultDiv.innerHTML = '<div style="padding: 15px; background: #f8d7da; color: #721c24; border-radius: 6px;">An error occurred while tracking. Please try again.</div>';
    });
}

// Form submit listener
document.getElementById('trackingForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = document.getElementById('trackIdInput').value.trim();
    if (id) {
        fetchTracking(id);
    }
});

// Load user's recent requests
function loadMyRequests() {
    const formData = new FormData();
    formData.append('action', 'get_my_requests');

    fetch('handle-service.php', {
        method: 'POST',
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.success && data.requests && data.requests.length > 0) {
            const container = document.getElementById('myRequestsCard');
            const listDiv = document.getElementById('myRequestsList');
            container.style.display = 'block';

            let tableHtml = `
                <table class="my-requests-table">
                    <thead>
                        <tr>
                            <th>Tracking ID</th>
                            <th>Document</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            data.requests.forEach(r => {
                tableHtml += `
                    <tr>
                        <td><strong>${r.reference_no}</strong></td>
                        <td>${r.doc_name}</td>
                        <td>${r.created_at}</td>
                        <td><span style="font-weight:600; font-size:0.85rem;">${r.status}</span></td>
                        <td><button type="button" onclick="document.getElementById('trackIdInput').value='${r.reference_no}'; fetchTracking('${r.reference_no}');" style="padding: 4px 10px; background: #f0f2f5; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; font-size: 0.8rem;">View Status</button></td>
                    </tr>
                `;
            });

            tableHtml += `</tbody></table>`;
            listDiv.innerHTML = tableHtml;
        }
    })
    .catch(e => {});
}

// Auto run if reference number exists in URL
const urlRef = document.getElementById('trackIdInput').value.trim();
if (urlRef) {
    fetchTracking(urlRef);
}

loadMyRequests();
</script>