<script lang="ts">
	import '../../app.css';	
    
    let { children } = $props();
</script>

<style>
    #layout {
        min-height: calc(100vh - 80px);
        padding-top: 80px;
    }

    @media (min-width: 768px) {
        #layout {
            padding-top: 150px;
        }
    }
</style>

<div id="layout">
    {@render children()}
</div>

