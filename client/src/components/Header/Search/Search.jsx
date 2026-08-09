import { MdClose, MdMic, MdMicNone } from "react-icons/md";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import useFetch from "../../../hooks/useFetch";
import "./Search.scss";

const Search = ({ setShowSearch }) => {
    const [query, setQuery] = useState("");
    const [isListening, setIsListening] = useState(false);

    const navigate = useNavigate();

    // Store SpeechRecognition object
    const recognitionRef = useRef(null);

    // -------------------------------
    // Web Speech API setup
    // -------------------------------
    useEffect(() => {
        // Browser compatibility
        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.log("Speech Recognition is not supported in this browser");
            return;
        }

        const recognition = new SpeechRecognition();

        // We want one final result
        recognition.continuous = false;

        // We want the final result
        recognition.interimResults = false;

        // Language
        recognition.lang = "en-US";

        // When speech recognition gives result
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;

            console.log("Voice input:", transcript);

            setQuery(transcript);
        };

        // When recognition stops
        recognition.onend = () => {
            setIsListening(false);
        };

        // If error occurs
        recognition.onerror = (event) => {
            console.log("Speech recognition error:", event.error);
            setIsListening(false);
        };

        recognitionRef.current = recognition;

        // Cleanup
        return () => {
            recognition.stop();
        };
    }, []);

    // -------------------------------
    // Start / Stop microphone
    // -------------------------------
    const handleMicClick = () => {
        if (!recognitionRef.current) {
            alert(
                "Speech recognition is not supported in this browser. Please use Google Chrome."
            );
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            setIsListening(true);
            recognitionRef.current.start();
        }
    };

    // -------------------------------
    // Normal typing
    // -------------------------------
    const onChange = (event) => {
        setQuery(event.target.value);
    };

    // -------------------------------
    // Existing API search
    // -------------------------------
    let { data } = useFetch(
        `/api/products?populate=*&filters[title][$contains]=${query}`
    );

    if (!query.length) {
        data = null;
    }

    return (
        <div className="search-modal">
            
            {/* Search input */}
            <div className="form-field">

                <input
                    type="text"
                    autoFocus
                    placeholder={
                        isListening
                            ? "Listening..."
                            : "Search for products"
                    }
                    value={query}
                    onChange={onChange}
                />

                {/* Microphone */}
                <button
                    type="button"
                    className={`mic-button ${
                        isListening ? "listening" : ""
                    }`}
                    onClick={handleMicClick}
                >
                    {isListening ? <MdMic /> : <MdMicNone />}
                </button>

                {/* Close */}
                <MdClose
                    className="close-icon"
                    onClick={() => setShowSearch(false)}
                />
            </div>

            {/* Listening message */}
            {isListening && (
                <div className="listening-text">
                    🎙️ Listening...
                </div>
            )}

            {/* Search results */}
            <div className="search-result-content">
                <div className="search-results">

                    {data?.data.map((item) => (
                        <div
                            key={item.id}
                            className="search-result-item"
                            onClick={() => {
                                navigate("/product/" + item.id);
                                setShowSearch(false);
                            }}
                        >
                            <div className="image-container">
                                <img
                                    src={
                                        process.env.REACT_APP_ABHI_URL +
                                        item.attributes.img.data[0]
                                            .attributes.url
                                    }
                                    alt=""
                                />
                            </div>

                            <div className="prod-details">
                                <span className="name">
                                    {item.attributes.title}
                                </span>

                                <span className="desc">
                                    {item.attributes.desc}
                                </span>
                            </div>
                        </div>
                    ))}

                </div>
            </div>
        </div>
    );
};

export default Search;