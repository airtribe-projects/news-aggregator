const express = require('express');
const { getNews, performAction, getSavedArticles } = require('../controllers/newsControllers');
const { verifyToken } = require('../middlewares/verifyToken');

const router = express.Router();

router.use(verifyToken);

router.get('/', async (req, res) => {
  try{
    const user = req.user;
    const news_data = await getNews(user.preferences);
  
    res.send({
      news : news_data.articles
    })
  }catch(error){
    res.status(500).send({
      error : "Internal server error"
    })
  }
})

router.post('/:id/:action', async (req, res) => {
  try{
    const { id, action } = req.params;
    const user = req.user;
    
    const result = await performAction(user._id, action, id);

    let status = 200;

    if(result.error){
      status = 400;
    }
    
    res.status(status).send({
      message: result.message
    })
  }catch(error){
    res.status(500).send({
      error : "Internal server error"
    })
  }
})

router.get('/:list', async (req, res) => {
  try{
    const articles = await getSavedArticles(req.user, req.params.list);

    if(articles.error){
      return res.status(404).send({
        error : articles?.message || `Unknown list - ${req.params.list}`
      })
    }

    res.send({
      news : articles
    })
  }catch(error){
    res.status(500).send({
      error : "Internal server error"
    })
  }
})

router.get('/search/:keyword', async (req, res) => {
  try{
    const news_data = await getNews([req.params.keyword]);
  
    res.send({
      news : news_data.articles
    })
  }catch(error){
    res.status(500).send({
      error : "Internal server error"
    })
  }
})

module.exports = router;
