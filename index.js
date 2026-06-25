const axios = require('axios');

module.exports = async function (context) {
    const { req, res, log, error } = context;

    // 1. التحقق من الطلب
    if (req.method !== 'POST') {
        return res.json({ error: 'Only POST requests allowed' }, 405);
    }

    const { prompt, mode, model } = req.body;
    if (!prompt) {
        return res.json({ error: 'Prompt is required' }, 400);
    }

    const POLLINATIONS_API_KEY = 'sk_ImnwwVCJpg53tjNtxuxUIfvwr3Nkk2XM';

    try {
        log('إرسال طلب إلى Pollinations AI...');
        
        let endpoint = 'https://text.pollinations.ai/openai';
        if (mode === 'image') endpoint = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt);

        if (mode === 'chat') {
            const response = await axios.post(endpoint, {
                messages: [{ role: 'user', content: prompt }],
                model: model || 'openai'
            }, {
                headers: { 'Authorization': `Bearer ${POLLINATIONS_API_KEY}` }
            });
            return res.json({ result: response.data.choices[0].message.content });
        } else {
            // للصور نعيد الرابط مباشرة
            return res.json({ result: endpoint });
        }

    } catch (err) {
        error('خطأ في الاتصال بـ Pollinations: ' + err.message);
        return res.json({ error: 'AI Service Error' }, 500);
    }
};
