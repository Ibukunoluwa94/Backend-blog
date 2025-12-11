import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';

dotenv.config();
const app = express();
const { json, urlencoded } = express;

//Middlewares
app.use(helmet());
app.use(compression());
app.use(json());
app.use(urlencoded({extended: true}));

app.use(cors({
    origin: 'https://google.com',
    optionsSuccessStatus: 200
}));

//Temporary database
const blogPosts = [];
app.get('/', (req, res) => {
    res.send('Welcome to Debby Blogs API')
});

//CREATE NEW POST
app.post('/create-post', (req, res) => {
    const { title, content, author, category, tags, isPublished, images } = req.body;

    if(!title || !content || !author){
        return res.status(422).json({
            status: 'error',
            message: 'Title, Content and Author are required'
        });
    }

    if(isPublished && typeof isPublished !== 'boolean') {
        return res.status(422).json({
            status: 'error',
            message: 'isPublished must be a boolean value'
        });
    }

    if(images && !Array.isArray(images)) {
        return res.status(422).json({
            status: 'error',
            message: 'images must be an Array'
        })
    }

    if(images && images.length < 1){
        return res.status(422).json({
            status: 'error',
            message: 'images must contain at least one image'
        })
    }

    const newPost = {
        id: blogPosts.length === 0 ? 1 : blogPosts.length + 1,
        title, 
        content,
        author,
        category: category ?? 'general',
        tags: tags ? tags.split(',') : [],
        isPublished: isPublished ?? false,
        images: images ?? []
    };

    blogPosts.push(newPost);

    return res.status(201).json({
        status: 'success',
        message: 'post created successfully',
        data: newPost
    });
});

//GET ALL PUBLISHED POSTS (GET)
app.get('/post', (req, res) => {
    const posts = blogPosts.filter(post => post && post.isPublished === true);

    return res.status(200).json({
        status: 'success',
        message: 'Blog post retrieved successfully',
        data: posts
    });
});

//GET ONE POST (GET)
app.get('/post/:post_id', (req, res) => {
    const postId = parseInt(req.params.post_id);
    const post = blogPosts.find(post => post && post.id === postId);

    if(!post){
        return res.status(400).json({
            status: 'error',
            message: 'post does not exist'
        });
    }

    return res.status(200).json({
        status: 'success',
        message: 'Blog post retrieved successfully',
        data: post
    });
});

//DELETE BLOG POST (DELETE)
app.delete('/post/:post_id', (req, res) =>{
    const postId = parseInt(req.params.post_id);
    const index = blogPosts.findIndex(post => post && post.id === postId);

    if(index === -1){
        return res.status(404).json({
            status: 'error',
            message: 'post not found'
        });
    }
    blogPosts.splice(index, 1);

    return res.status(200).json({
        status: 'success',
        message: 'post deleted succesfully'
    });
});

//EDIT BLOG POST (PUT)
app.put('/post/:post_id', (req, res) => {
    const postId = parseInt(req.params.post_id);
    const post = blogPosts.find(post => post && post.id === postId);

    if(!post){
        return res.status(404).json({
            status: 'error',
            message: 'post not found'
        });
    }

    const { title, content, author, category, tags, images} = req.body;
    post.title = title ?? post.title;
    post.content = content ?? post.content;
    post.author = author ?? post.author;
    post.category = category ?? post.category;
    post.tags = tags ? tags.split(',') : post.tags;
    post.images = images ?? post.images;

    return res.status(200).json({
        status: 'success',
        message: 'post updated successfully',
        data: post
    });
});

//PUBLISH POST (PATCH)
app.patch('/post/:post_id/publish', (req, res) => {
    const postId = parseInt(req.params.post_id);
    const post = blogPosts.find(post => post && post.id === postId);

    if(!post){
        return res.status(404).json({
            status: 'error',
            message: 'post not found'
        });
    }

    post.isPublished = true;

    return res.status(200).json({
        status: 'success',
        message: 'post published successfully',
        data: post
    });
});

//404 Middleware
app.use((req, res) => {
    res.status(404).json({
        status: 'error',
        message: 'Resource not found'
    });
});

//General Error handler
app.use((err, req, res, next) => {
    res.status(500).json({
        status: 'error',
        meassage: 'something went wrong on the server'
    });
});
const port = process.env.PORT ?? 4000
const host = process.env.HOST;

app.listen(port, () => {
    console.log(`Server running on ${host}:${port}`);
});