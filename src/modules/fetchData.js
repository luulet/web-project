const fetchData = async (url, options) => {
    const response = await fetch(url, options);

    if (!response.ok) {
        let message = response.statusText || `HTTP ${response.status}`;
        try {
            const errBody = await response.json();
            if (errBody.message) message = errBody.message;
        } catch { /* ignore */ }
        throw new Error(message);
    }

    return await response.json();
};

export default fetchData;