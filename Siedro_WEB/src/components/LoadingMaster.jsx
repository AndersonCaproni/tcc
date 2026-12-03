import loadingVideo from "../assets/loading.mp4"

const LoadingMaster = ({ start }) => {
    return (
        start &&
        <div
            style={{
                position: "fixed",
                width: "100%",
                height: "100%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "#FAFCFB"
            }}
        >
            <video
                src={loadingVideo}
                autoPlay
                muted
                loop
                style={{
                    position: "relative",
                    width: "50%",
                    maxWidth: "300px",
                    height: "auto"
                }}
            />
        </div>
    )
}

export default LoadingMaster