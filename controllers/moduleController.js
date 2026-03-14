const Module = require("../models/Module");

exports.createModule = async (req, res) => {
    try {
        const { title, hazardType, content, quizId } = req.body || {};
        if (!title || !hazardType) return res.status(400).json({ error: "title and hazardType are required" });
        const mod = await Module.create({ title, hazardType, content: content || "", quizId: quizId || null, published: false });
        return res.json({ ok: true, id: mod._id.toString() });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Create module failed" });
    }
};

exports.updateModule = async (req, res) => {
    try {
        const { title, hazardType, content, quizId } = req.body || {};
        const updatedModule = await Module.findByIdAndUpdate(req.params.id, { title, hazardType, content, quizId: quizId || null }, { new: true, runValidators: true });
        if (!updatedModule) return res.status(404).json({ error: "Module not found" });
        return res.json(updatedModule);
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Update module failed" });
    }
};

exports.publishModule = async (req, res) => {
    try {
        const id = req.params.id;
        const updated = await Module.findByIdAndUpdate(id, { $set: { published: true } }, { new: true });
        if (!updated) return res.status(404).json({ error: "Module not found" });
        return res.json({ ok: true, id: updated._id.toString(), published: updated.published });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Publish failed" });
    }
};

exports.listModules = async (_req, res) => {
    try {
        const modules = await Module.find({}).sort({ createdAt: -1 }).lean();
        return res.json(modules);
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "List modules failed" });
    }
};

exports.getModule = async (req, res) => {
    try {
        const module = await Module.findById(req.params.id).lean();
        if (!module) return res.status(404).json({ error: "Module not found" });
        return res.json(module);
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Fetch module failed" });
    }
};

exports.deleteModule = async (req, res) => {
    try {
        const deletedModule = await Module.findByIdAndDelete(req.params.id);
        if (!deletedModule) return res.status(404).json({ error: "Module not found" });
        return res.json({ ok: true, id: deletedModule._id });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Delete module failed" });
    }
};
