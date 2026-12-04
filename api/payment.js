
module.exports = async function (req, res) {
    res.setHeader('Cache-Control', 'no-store');

    const key = process.env.BACKEND_API_KEY;
    const BACKEND_URL = 'https://payhero-callback-setup.onrender.com';

    if (!key) {
        return res.status(503).json({
            error: 'Payment API key is not configured.'
        });
    }

    const path = req.query.path;
    let body;

    // Initiate M-Pesa STK Push
    if (req.method === 'POST' && path === '/pay') {

        const { uid, phone, amount } = req.body || {};

        if (
            typeof uid !== 'string' ||
            typeof phone !== 'string' ||
            !/^0[17]\d{8}$/.test(uid) ||
            !/^0[17]\d{8}$/.test(phone) ||
            amount !== 100
        ) {
            return res.status(400).json({
                error: 'Enter a valid M-Pesa phone number.'
            });
        }

        body = JSON.stringify({
            uid: uid,
            phone: phone,
            amount: 100
        });

    // Check payment status
    } else if (
        req.method === 'GET' &&
        typeof path === 'string' &&
        /^\/status\/[a-zA-Z0-9_.%~-]{1,200}$/.test(path)
    ) {
        body = undefined;

    } else {
        return res.status(405).json({
            error: 'Unsupported payment request.'
        });
    }

    if (process.env.PRIVATE_TEST_ENABLED !== 'true') {
        return res.status(503).json({
            error: 'Private payment test disabled.'
        });
    }

    try {
        const response = await fetch(BACKEND_URL + path, {
            method: req.method,
            headers: {
                'X-API-Key': key,
                'Content-Type': 'application/json'
            },
            body: body,
            signal: AbortSignal.timeout(25000)
        });

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error: data.message ||
                       data.error ||
                       'Payment request failed.'
            });
        }

        if (req.method === 'POST') {
            return res.status(200).json({
                success: data.success,
                reference: data.reference
            });
        }

        return res.status(200).json({
            state: data.state,
            amount: data.amount
        });

    } catch (error) {
        return res.status(502).json({
            error: 'Payment backend unavailable.'
        });
    }
};
