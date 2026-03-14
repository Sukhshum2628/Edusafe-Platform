module.exports = (io) => {
    io.on("connection", (socket) => {
        console.log("New client connected:", socket.id);

        socket.on("join_room", (room) => {
            socket.join(room);
            console.log(`Socket ${socket.id} joined room: ${room}`);
        });

        socket.on("admin:trigger_emergency", (payload) => {
            console.log("Emergency Triggered by Admin:", payload);
            io.emit("emergency:alert", payload);
        });

        socket.on("student:location_update", (payload) => {
            io.to("admin").emit("admin:student_location", payload);
        });

        socket.on("disconnect", () => {
            console.log("Client disconnected:", socket.id);
        });
    });
};
