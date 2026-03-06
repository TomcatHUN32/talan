import { useState, useEffect } from "react";
import { Header } from "../components/Header";
import { FriendsSidebar } from "../components/FriendsSidebar";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { toast } from "sonner";
import {
ThumbsUp,
MessageCircle,
Send,
Image as ImageIcon,
Trash2,
Zap,
Calendar,
MapPin
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { hu } from "date-fns/locale";
import { useNavigate } from "react-router-dom";

export const Feed = () => {
const { user } = useAuth();
const navigate = useNavigate();

const [posts, setPosts] = useState([]);
const [content, setContent] = useState("");
const [imageBase64, setImageBase64] = useState("");
const [loading, setLoading] = useState(false);

const [expandedPost, setExpandedPost] = useState(null);
const [comments, setComments] = useState({});
const [commentText, setCommentText] = useState({});

const [highlightedEvents, setHighlightedEvents] = useState([]);

useEffect(() => {
fetchPosts();
fetchHighlightedEvents();
}, []);

const fetchPosts = async () => {
try {
const response = await api.get("/posts/feed");
setPosts(response.data);
} catch (error) {
console.error(error);
}
};

const fetchHighlightedEvents = async () => {
try {
const response = await api.get("/events/highlighted");
setHighlightedEvents(response.data);
} catch (error) {
console.error(error);
}
};

const handleCreatePost = async (e) => {
e.preventDefault();


if (!content.trim()) {
  toast.error("Írj valamit!");
  return;
}

setLoading(true);

try {
  await api.post("/posts", {
    content,
    image_base64: imageBase64
  });

  setContent("");
  setImageBase64("");
  fetchPosts();

  toast.success("Bejegyzés létrehozva");
} catch {
  toast.error("Hiba történt");
} finally {
  setLoading(false);
}


};

const handleImageUpload = (e) => {
const file = e.target.files?.[0];
if (!file) return;


const reader = new FileReader();

reader.onloadend = () => {
  setImageBase64(reader.result);
};

reader.readAsDataURL(file);


};

const handleReact = async (postId) => {
try {
await api.post(`/posts/${postId}/react`, {
reaction_type: "like"
});


  fetchPosts();
} catch {
  toast.error("Hiba történt");
}


};

const handleDeletePost = async (postId) => {
if (!window.confirm("Biztosan törlöd?")) return;


try {
  await api.delete(`/posts/${postId}`);
  fetchPosts();
  toast.success("Bejegyzés törölve");
} catch {
  toast.error("Hiba történt");
}


};

const loadComments = async (postId) => {
try {
const response = await api.get(`/posts/${postId}/comments`);


  setComments((prev) => ({
    ...prev,
    [postId]: response.data
  }));
} catch (error) {
  console.error(error);
}


};

const handleComment = async (postId) => {
const text = commentText[postId];


if (!text?.trim()) return;

try {
  await api.post(`/posts/${postId}/comment`, {
    content: text
  });

  setCommentText((prev) => ({
    ...prev,
    [postId]: ""
  }));

  loadComments(postId);
  fetchPosts();

  toast.success("Komment hozzáadva");
} catch {
  toast.error("Hiba történt");
}


};

const toggleComments = (postId) => {
if (expandedPost === postId) {
setExpandedPost(null);
return;
}


setExpandedPost(postId);
loadComments(postId);

};

return ( <div className="min-h-screen bg-background"> <Header />

```
  <div className="max-w-7xl mx-auto px-4 py-4 md:py-8">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

      {/* FEED */}
      <div className="lg:col-span-8 space-y-6">

        {/* CREATE POST */}
        <Card className="bg-zinc-900/50 border-white/5">
          <CardHeader>
            <h2 className="font-chakra text-xl font-semibold uppercase text-white">
              Bejegyzés létrehozása
            </h2>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleCreatePost} className="space-y-4">

              <Textarea
                placeholder="Mire gondolsz?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="bg-zinc-950 border-zinc-800 text-white"
              />

              {imageBase64 && (
                <img
                  src={imageBase64}
                  className="rounded-lg"
                  alt="preview"
                />
              )}

              <div className="flex gap-2">

                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />

                  <div className="flex items-center gap-2 px-4 py-2 bg-zinc-800 rounded-sm">
                    <ImageIcon className="w-4 h-4" />
                    Kép
                  </div>
                </label>

                <Button
                  type="submit"
                  disabled={loading}
                  className="ml-auto bg-primary"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {loading ? "Közzététel..." : "Közzététel"}
                </Button>

              </div>
            </form>
          </CardContent>
        </Card>

        {/* POSTS */}
        {posts.map((post) => (
          <Card key={post.post_id} className="bg-zinc-900/50 border-white/5">

            <CardHeader>
              <div className="flex justify-between">

                <div className="flex gap-3">

                  <Avatar>
                    <AvatarImage src={post.profile_pic} />
                    <AvatarFallback>
                      {post.username?.[0]}
                    </AvatarFallback>
                  </Avatar>

                  <div>
                    <p className="text-white font-semibold">
                      {post.username}
                    </p>

                    <p className="text-xs text-zinc-500">
                      {formatDistanceToNow(
                        new Date(post.created_at),
                        { addSuffix: true, locale: hu }
                      )}
                    </p>
                  </div>

                </div>

                {(post.user_id === user?.user_id || user?.role === 1) && (
                  <button
                    onClick={() => handleDeletePost(post.post_id)}
                    className="text-zinc-500 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}

              </div>
            </CardHeader>

            <CardContent className="space-y-4">

              <p className="text-zinc-300">{post.content}</p>

              {post.image_base64 && (
                <img
                  src={post.image_base64}
                  className="rounded-lg"
                  alt="post"
                />
              )}

              <div className="flex gap-4 border-t pt-3">

                <button
                  onClick={() => handleReact(post.post_id)}
                  className="flex items-center gap-2 text-zinc-400 hover:text-primary"
                >
                  <ThumbsUp className="w-4 h-4" />
                  {post.reaction_count}
                </button>

                <button
                  onClick={() => toggleComments(post.post_id)}
                  className="flex items-center gap-2 text-zinc-400 hover:text-primary"
                >
                  <MessageCircle className="w-4 h-4" />
                  {post.comment_count}
                </button>

              </div>

              {/* COMMENTS */}
              {expandedPost === post.post_id && (
                <div className="space-y-3 border-t pt-3">

                  {comments[post.post_id]?.map((comment) => (
                    <div key={comment.comment_id} className="flex gap-2">

                      <Avatar className="w-8 h-8">
                        <AvatarImage src={comment.profile_pic} />
                        <AvatarFallback>
                          {comment.username?.[0]}
                        </AvatarFallback>
                      </Avatar>

                      <div className="bg-zinc-800 p-3 rounded-lg flex-1">
                        <p className="text-white text-sm font-semibold">
                          {comment.username}
                        </p>

                        <p className="text-zinc-300 text-sm">
                          {comment.content}
                        </p>
                      </div>

                    </div>
                  ))}

                  <div className="flex gap-2">

                    <Textarea
                      placeholder="Írj kommentet..."
                      value={commentText[post.post_id] || ""}
                      onChange={(e) =>
                        setCommentText((prev) => ({
                          ...prev,
                          [post.post_id]: e.target.value
                        }))
                      }
                    />

                    <Button
                      size="sm"
                      onClick={() => handleComment(post.post_id)}
                    >
                      <Send className="w-4 h-4" />
                    </Button>

                  </div>

                </div>
              )}

            </CardContent>

          </Card>
        ))}

        {/* MOBILE SIDEBAR */}
        <div className="lg:hidden">
          <FriendsSidebar />
        </div>

      </div>

      {/* DESKTOP SIDEBAR */}
      <div className="hidden lg:block lg:col-span-4 space-y-6">

        <Card className="bg-zinc-900/50 border-white/5">

          <CardHeader>
            <h3 className="font-chakra text-lg font-bold uppercase text-white flex gap-2">
              <Zap className="w-5 h-5 text-primary" />
              Kiemelt események
            </h3>
          </CardHeader>

          <CardContent className="space-y-4">

            {highlightedEvents.map((event) => (
              <div
                key={event.event_id}
                className="p-4 bg-zinc-800 rounded-lg cursor-pointer"
                onClick={() => navigate("/events")}
              >

                <h4 className="text-white font-bold">
                  {event.title}
                </h4>

                <div className="text-xs text-zinc-400 mt-2 flex gap-2">

                  <Calendar className="w-3 h-3" />

                  {format(
                    new Date(event.date),
                    "MMM d.",
                    { locale: hu }
                  )}

                </div>

                <div className="text-xs text-zinc-400 flex gap-2">

                  <MapPin className="w-3 h-3" />
                  {event.city}

                </div>

              </div>
            ))}

          </CardContent>

        </Card>

        <FriendsSidebar />

      </div>

    </div>
  </div>
</div>

);
};
