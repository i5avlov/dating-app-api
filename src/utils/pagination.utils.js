const { PAGINATION } = require('../constants/users.constants'); 

module.exports = { 
    getPaginated: async (elementsQuery, elementsCount, pageNumber, perPageCount) => { 
        // Number of pages before page 
        const pagesToSkip = pageNumber - 1; 
        // Number of pages 
        const pagesCount = Math.ceil(elementsCount / perPageCount); 

        // <Number of elements to skip> = <Pages before> * <Number of elements on page> 
        let onPageElements = await elementsQuery 
            .skip(pagesToSkip * perPageCount)
            .limit(perPageCount); 

        // Returns an object with pagination data 
        return { 
            onPageElements, 
            pageNumber, 
            perPageCount, 
            pagesCount, 
            perPageOptions: PAGINATION.USERS_PER_PAGE_OPTIONS 
        }; 
    }, 

}; 
