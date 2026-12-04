export const createTask = async (req, res) => {
    try {
        const taskData = req.body;
        
        res.status(201).json({ 
            status: 'success', 
            data: { 
                ...taskData, 
                id: Date.now().toString(), 
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            } 
        });
    } catch (error) {
        res.status(400).json({ status: 'error', message: error.message });
    }
};


export const getTasksByProject = async (req, res) => {
    try {
        const { projectId } = req.params;
        res.status(200).json({ status: 'success', data: [] });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
};
